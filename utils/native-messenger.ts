const HOST_NAME = 'com.streamlearning.helper';

interface NativeResponse {
  success: boolean;
  error?: string;
  path?: string;
  version?: string;
  directories?: string[];
}

/**
 * Check if the native messaging host is available.
 */
export async function isNativeHostAvailable(): Promise<boolean> {
  try {
    const response = (await browser.runtime.sendNativeMessage(HOST_NAME, {
      action: 'ping',
    })) as NativeResponse;
    return response?.success === true;
  } catch {
    return false;
  }
}

/**
 * Save a file via the native messaging host.
 */
export async function saveViaNativeHost(
  filePath: string,
  content: string,
): Promise<NativeResponse> {
  return browser.runtime.sendNativeMessage(HOST_NAME, {
    action: 'save',
    filePath,
    content,
  }) as Promise<NativeResponse>;
}

/**
 * List subdirectories at a given path via the native messaging host.
 */
export async function listDirectories(
  path: string,
): Promise<string[]> {
  const response = (await browser.runtime.sendNativeMessage(HOST_NAME, {
    action: 'list_dir',
    path,
  })) as NativeResponse;
  return response.success ? (response.directories || []) : [];
}
