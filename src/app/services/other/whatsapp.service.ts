import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConfigService } from './config.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class WhatsappService {
  public url: any = new BehaviorSubject<any>({});

  constructor(
    private _http: HttpClient,
    private _configService: ConfigService
  ) {
    this.url = this._configService.getConfigProperty('url');
  }

  public sendTextMessage(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http.post<any>(this.url + 'whatsapp/sendtextmessage', body, {
      headers
    });
  }

  public sendMultimediaMessage(data: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = JSON.stringify(data);
    return this._http.post<any>(
      this.url + 'whatsapp/sendmultimediamessage',
      body,
      {
        headers
      }
    );
  }
}
