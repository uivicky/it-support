export interface DriveFormSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface GoogleFormQuestionOption {
  value: string;
}

export interface GoogleFormItem {
  itemId?: string;
  title?: string;
  description?: string;
  questionItem?: {
    question?: {
      questionId?: string;
      required?: boolean;
      textQuestion?: { paragraph?: boolean };
      choiceQuestion?: { type?: string; options?: GoogleFormQuestionOption[] };
      scaleQuestion?: { low?: number; high?: number };
    };
  };
}

export interface GoogleFormDocument {
  formId: string;
  info?: {
    title?: string;
    description?: string;
    documentTitle?: string;
  };
  responderUri?: string;
  linkedSheetId?: string;
  items?: GoogleFormItem[];
}

export interface GoogleFormAnswerValue {
  textAnswers?: {
    answers?: Array<{ value?: string }>;
  };
}

export interface GoogleFormResponseEntry {
  responseId: string;
  createTime?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
  answers?: Record<string, GoogleFormAnswerValue>;
}

export class GoogleWorkspaceApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleWorkspaceApiError';
    this.status = status;
  }
}

export function buildFormsApiUrl(formId: string, suffix = ''): string {
  const cleanId = formId.trim();
  if (!cleanId) {
    throw new GoogleWorkspaceApiError('A valid Google Form ID is required.', 400);
  }
  const safeFormId = encodeURIComponent(cleanId);
  return `https://forms.googleapis.com/v1/forms/${safeFormId}${suffix}`;
}

export function buildDriveFileApiUrl(fileId: string): string {
  const cleanId = fileId.trim();
  if (!cleanId) {
    throw new GoogleWorkspaceApiError('A valid Google Drive File ID is required.', 400);
  }
  const safeFileId = encodeURIComponent(cleanId);
  return `https://www.googleapis.com/drive/v3/files/${safeFileId}`;
}

async function parseGoogleApiResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Google Workspace API error (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = errBody.error.message;
      }
    } catch {
      // Ignore JSON parsing failure on non-JSON error responses
    }
    throw new GoogleWorkspaceApiError(message, res.status);
  }

  if (res.status === 204) {
    return {} as T;
  }
  return (await res.json()) as T;
}

export async function listGoogleForms(accessToken: string): Promise<DriveFormSummary[]> {
  const query = encodeURIComponent(
    "mimeType='application/vnd.google-apps.form' and trashed=false"
  );
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=25`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = await parseGoogleApiResponse<{ files?: DriveFormSummary[] }>(res);
  return data.files || [];
}

export async function getGoogleForm(
  accessToken: string,
  formId: string
): Promise<GoogleFormDocument> {
  const url = buildFormsApiUrl(formId);
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return parseGoogleApiResponse<GoogleFormDocument>(res);
}

export async function getGoogleFormResponses(
  accessToken: string,
  formId: string
): Promise<GoogleFormResponseEntry[]> {
  const url = buildFormsApiUrl(formId, '/responses');
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = await parseGoogleApiResponse<{ responses?: GoogleFormResponseEntry[] }>(res);
  return data.responses || [];
}

export async function createFeedbackGoogleForm(
  accessToken: string,
  params: { title: string; description: string }
): Promise<GoogleFormDocument> {
  const cleanTitle = params.title.trim() || 'IT SUPPORT Visitor Feedback';
  const cleanDescription =
    params.description.trim() ||
    'Share feedback, corrections, or topic suggestions for IT SUPPORT.';

  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: cleanTitle,
        documentTitle: cleanTitle,
      },
    }),
  });

  const created = await parseGoogleApiResponse<GoogleFormDocument>(createRes);

  const batchUrl = buildFormsApiUrl(created.formId, ':batchUpdate');
  const batchRes = await fetch(batchUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests: [
        {
          updateFormInfo: {
            info: {
              description: cleanDescription,
            },
            updateMask: 'description',
          },
        },
        {
          createItem: {
            item: {
              title: 'Your Name',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 0 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Your Location (City and Country)',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 1 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Description & Suggestions',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: true },
                },
              },
            },
            location: { index: 2 },
          },
        },
      ],
    }),
  });

  const updated = await parseGoogleApiResponse<{ form?: GoogleFormDocument }>(batchRes);
  return updated.form || created;
}

export async function updateGoogleForm(
  accessToken: string,
  formId: string,
  updates: {
    title?: string;
    description?: string;
    newQuestionTitle?: string;
    newQuestionParagraph?: boolean;
    newQuestionRequired?: boolean;
    currentItemCount: number;
  }
): Promise<GoogleFormDocument> {
  const requests: Record<string, unknown>[] = [];
  const infoUpdates: Record<string, string> = {};
  const maskParts: string[] = [];

  if (updates.title !== undefined && updates.title.trim()) {
    infoUpdates.title = updates.title.trim();
    maskParts.push('title');
  }
  if (updates.description !== undefined) {
    infoUpdates.description = updates.description.trim();
    maskParts.push('description');
  }

  if (maskParts.length > 0) {
    requests.push({
      updateFormInfo: {
        info: infoUpdates,
        updateMask: maskParts.join(','),
      },
    });
  }

  if (updates.newQuestionTitle && updates.newQuestionTitle.trim()) {
    requests.push({
      createItem: {
        item: {
          title: updates.newQuestionTitle.trim(),
          questionItem: {
            question: {
              required: Boolean(updates.newQuestionRequired),
              textQuestion: {
                paragraph: Boolean(updates.newQuestionParagraph),
              },
            },
          },
        },
        location: { index: Math.max(0, updates.currentItemCount) },
      },
    });
  }

  if (requests.length === 0) {
    return getGoogleForm(accessToken, formId);
  }

  const batchUrl = buildFormsApiUrl(formId, ':batchUpdate');
  const res = await fetch(batchUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      includeFormInResponse: true,
      requests,
    }),
  });

  const data = await parseGoogleApiResponse<{ form?: GoogleFormDocument }>(res);
  return data.form || getGoogleForm(accessToken, formId);
}

export async function trashGoogleForm(accessToken: string, fileId: string): Promise<void> {
  const url = buildDriveFileApiUrl(fileId);
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ trashed: true }),
  });
  await parseGoogleApiResponse<Record<string, unknown>>(res);
}
