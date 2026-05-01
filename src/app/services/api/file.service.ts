import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import imageCompression from 'browser-image-compression';
import { ConfigService } from '../other/config.service';
import { IndexedDBService } from '../other/indexeddb.service';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * FileService handles operations related to file management, including uploading, downloading, and deleting files on the server.
 */
@Injectable()
export class FileService {
  /**
   * Base URL for the server.
   */
  public baseUrl: string;

  /**
   * Endpoint for uploading files to the server.
   */
  public uploadEndpoint: string;

  /**
   * Creates an instance of FileService.
   * @param _http Angular's HttpClient for making HTTP requests.
   * @param _configService Service for retrieving configuration properties.
   * @param _indexedDBService Service for accessing IndexedDB (token and user ID).
   */
  constructor(
    private _http: HttpClient,
    public _configService: ConfigService,
    private _indexedDBService: IndexedDBService
  ) {
    // Initialize base URL from the configuration service
    this.baseUrl = this._configService.getConfigProperty('url');

    // Define the complete endpoint for uploading files
    this.uploadEndpoint = `${this.baseUrl}globalmethods/uploadfiletoserver`;
  }

  // ============================================
  //             Upload Requests
  // ============================================

  /**
   * Uploads a file to the server.
   * @param serverUrl The server path where the file will be stored.
   * @param file The file to be uploaded.
   * @param docName The name to be given to the file on the server.
   * @returns A Promise that resolves with the server response or rejects with an error.
   */
  async uploadFileToServer(
    serverUrl: string,
    file: File,
    docName: string
  ): Promise<any> {
    // Get token and user ID for authentication
    const [token, id_usr_trans] = await Promise.all([
      this._indexedDBService.getToken(),
      this._indexedDBService.getIdUsr()
    ]);

    // Create FormData with file and parameters
    const formData: FormData = new FormData();
    formData.append('serverUrl', serverUrl);
    formData.append('docName', docName.toLowerCase());
    // Send single file without array notation (backend expects single file, not array)
    formData.append('uploads', file);

    // Build URL with id_usr_trans parameter
    const url = new URL(this.uploadEndpoint);
    if (id_usr_trans) {
      url.searchParams.append('id_usr_trans', id_usr_trans.toString());
    }

    // Use XMLHttpRequest to avoid any HttpClient/FormData serialization issues
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            try {
              resolve(JSON.parse(xhr.responseText));
            } catch (e) {
              reject(new Error('Invalid JSON response'));
            }
          } else {
            try {
              const errorResponse = JSON.parse(xhr.responseText);
              reject(errorResponse);
            } catch (e) {
              reject(new Error(`Upload failed with status ${xhr.status}`));
            }
          }
        }
      };

      xhr.onerror = function () {
        reject(new Error('Network error during file upload'));
      };

      xhr.open('POST', url.toString(), true);

      // Set Authorization header manually
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      // Don't set Content-Type - let browser set it automatically with boundary for FormData
      xhr.send(formData);
    });
  }

  // ============================================
  //            Download Requests
  // ============================================

  /**
   * Gets the MIME type based on file extension.
   * @param fileName The name of the file.
   * @returns The MIME type string.
   */
  public getMimeType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    const mimeTypes: { [key: string]: string } = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ppt: 'application/vnd.ms-powerpoint',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      txt: 'text/plain',
      rtf: 'application/rtf'
    };
    return mimeTypes[extension] || 'application/octet-stream';
  }

  /**
   * Downloads a file from the server.
   * @param file Object containing the details of the file to be downloaded.
   * @returns An Observable emitting the file data as an ArrayBuffer.
   */
  public downloadFile(file: any): Observable<any> {
    // Backend expects JSON directly in the request body as a string
    // $request->getBody()->getContents() expects the raw JSON string
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    const body = JSON.stringify(file);
    return this._http.post(this.baseUrl + 'globalmethods/downloadfile', body, {
      headers,
      responseType: 'arraybuffer'
    });
  }

  // ============================================
  //             Delete Requests
  // ============================================

  /**
   * Deletes a file from the server.
   * @param file The name of the file to be deleted.
   * @returns An Observable emitting the server's response after deletion.
   */
  public deleteFile(file: string): Observable<any> {
    let jsonFile = { filename: file };
    let params = new HttpParams().set('json', JSON.stringify(jsonFile));
    let headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );
    return this._http.delete(this.baseUrl + 'globalmethods/deletefile', {
      params,
      headers
    });
  }
}
