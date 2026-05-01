import { Injectable, OnInit } from '@angular/core';
import { VexConfigService } from '@vex/config/vex-config.service';
import * as localforage from 'localforage';
import { BehaviorSubject, from, Observable } from 'rxjs';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * IndexedDBService is responsible for managing data storage using IndexedDB via the LocalForage library.
 * This service provides methods to store, retrieve, and manage user information, settings, and other application data.
 *
 * Features:
 * - Manages user-related data and privileges.
 * - Provides methods to store and retrieve data from IndexedDB.
 * - Supports reactive programming with BehaviorSubjects.
 */
@Injectable()
export class IndexedDBService implements OnInit {
  private isLoading: BehaviorSubject<boolean>;
  private id_user: BehaviorSubject<number> = new BehaviorSubject(-1);
  private nombre: BehaviorSubject<string> = new BehaviorSubject('');
  private foto: BehaviorSubject<string> = new BehaviorSubject('');
  private email: BehaviorSubject<string> = new BehaviorSubject('');
  private is_usr: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private is_admin: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private is_studient: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private is_tutor: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private is_teacher: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private is_partner: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private is_insured: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private current_component: BehaviorSubject<string> = new BehaviorSubject('');
  private dateOut: BehaviorSubject<number> = new BehaviorSubject(0);
  private paypal_divisa: BehaviorSubject<string> = new BehaviorSubject('');
  private paypal_amount: BehaviorSubject<string> = new BehaviorSubject('');
  private paypal_qtt_order: BehaviorSubject<string> = new BehaviorSubject('');
  private paypal_order_subject: BehaviorSubject<string> = new BehaviorSubject(
    ''
  );
  private line_id: BehaviorSubject<number> = new BehaviorSubject(0);
  private from_component: BehaviorSubject<string> = new BehaviorSubject('');
  private auxArray: BehaviorSubject<Array<any>> = new BehaviorSubject([null]);
  private auxJson: BehaviorSubject<any> = new BehaviorSubject({});
  private menuDisabled: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private menuClosed: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private appLang: BehaviorSubject<any> = new BehaviorSubject(null);
  private usrFechaAlta: BehaviorSubject<string> = new BehaviorSubject('');
  private usrFechaBaja: BehaviorSubject<string> = new BehaviorSubject('');
  private id_integracion: BehaviorSubject<number> = new BehaviorSubject(-1);
  private redirecttorelogin: BehaviorSubject<boolean> = new BehaviorSubject(
    false
  );
  private modelo_seguro: BehaviorSubject<number> = new BehaviorSubject(0);
  private subdomain: BehaviorSubject<string> = new BehaviorSubject('');
  private divisa: BehaviorSubject<string> = new BehaviorSubject('EUR');

  private er: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private ew: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private eu: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private ed: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private sr: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private sw: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private su: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private sd: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private ar: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private aw: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private au: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private ad: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private ir: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private iw: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private iu: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private id: BehaviorSubject<boolean> = new BehaviorSubject(false);

  private cc_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private ce_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cm_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private ct_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private ch_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cea_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cpa_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private ces_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cps_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cei_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cpi_only: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private cva_only: BehaviorSubject<boolean> = new BehaviorSubject(true);

  private e_licenced: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private s_licenced: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private a_licenced: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private i_licenced: BehaviorSubject<boolean> = new BehaviorSubject(false);

  /*
   * User styles
   */
  private layout: BehaviorSubject<string> = new BehaviorSubject('apollo');
  private colorScheme: BehaviorSubject<string> = new BehaviorSubject('light');
  private themeClassName: BehaviorSubject<string> = new BehaviorSubject(
    'vex-theme-default'
  );
  private value: BehaviorSubject<number> = new BehaviorSubject(0.5);
  private unit: BehaviorSubject<string> = new BehaviorSubject('rem');
  private direction: BehaviorSubject<string> = new BehaviorSubject('rtl');
  private toolbarPosition: BehaviorSubject<string> = new BehaviorSubject(
    'fixed'
  );
  private footerVisible: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private footerPosition: BehaviorSubject<string> = new BehaviorSubject(
    'fixed'
  );

  constructor(private _vexConfigService: VexConfigService) {
    this.isLoading = new BehaviorSubject(false);
    this.initializeValues();
    this.getUsrInfo();
    this.getUsrPrivileges();
    this.getOtherInfo();
    this.loadUsrStyles();
  }

  /**
   * Angular lifecycle hook for component initialization.
   */
  ngOnInit(): void {}

  /**
   * Shows the loading spinner by setting isLoading to true.
   */
  public showSpinner() {
    this.isLoading.next(true);
  }

  /**
   * Hides the loading spinner by setting isLoading to false.
   */
  public hideSpinner() {
    this.isLoading.next(false);
  }

  /**
   * Returns the current loading state.
   * @returns Observable<boolean>
   */
  public isPageLoading(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  /**
   * Stores the user token in IndexedDB.
   * @param token The user token.
   * @returns Promise<void>
   */
  public async setToken(token: string): Promise<void> {
    await localforage.setItem('token', token);
  }

  /**
   * Retrieves the user token from IndexedDB.
   * @returns Promise<string | null>
   */
  public async getToken(): Promise<string | null> {
    return await localforage.getItem('token');
  }

  /**
   * Stores the user ID in IndexedDB.
   * @param id_user The user ID.
   * @returns Promise<void>
   */
  public async setIdUsr(id_user: number): Promise<void> {
    await localforage.setItem('id_user', id_user);
  }

  /**
   * Retrieves the user ID from IndexedDB.
   * @returns Promise<number | null>
   */
  public async getIdUsr(): Promise<number | null> {
    return await localforage.getItem('id_user');
  }

  /**
   * Removes the user token from IndexedDB.
   * @returns Promise<void>
   */
  public async removeToken(): Promise<void> {
    await localforage.removeItem('token');
  }

  /**
   * Clears all data stored in IndexedDB.
   * @returns Promise<void>
   */
  public async clearLocalForage(): Promise<void> {
    await localforage.clear();
  }

  /**
   * Sets the user ID and stores it in IndexedDB.
   * @param id_user The user ID.
   */
  public setUsrId(id_user: number) {
    this.id_user.next(id_user);
    localforage.setItem('id_user', id_user);
  }

  /**
   * Returns an observable of the user ID.
   * @returns Observable<number>
   */
  public getUsrId(): Observable<number> {
    return this.id_user.asObservable();
  }

  /**
   * Sets the user name and stores it in IndexedDB.
   * @param nombre The user name.
   */
  public setUsrName(nombre: string) {
    this.nombre.next(nombre);
    localforage.setItem('nombre', nombre);
  }

  /**
   * Returns an observable of the user name.
   * @returns Observable<string>
   */
  public getUsrName(): Observable<string> {
    return this.nombre.asObservable();
  }

  /**
   * Sets the user photo URL and stores it in IndexedDB.
   * @param foto The user photo URL.
   */
  public setUsrFoto(foto: string) {
    this.foto.next(foto);
    localforage.setItem('foto', foto);
  }

  /**
   * Returns an observable of the user photo URL.
   * @returns Observable<string>
   */
  public getUsrFoto(): Observable<string> {
    return this.foto.asObservable();
  }

  /**
   * Sets the user email and stores it in IndexedDB.
   * @param email The user email.
   */
  public setUsrEmail(email: string) {
    this.email.next(email);
    localforage.setItem('email', email);
  }

  /**
   * Returns an observable of the user email.
   * @returns Observable<string>
   */
  public getUsrEmail(): Observable<string> {
    return this.email.asObservable();
  }

  /**
   * Sets the is_user flag and stores it in IndexedDB.
   * @param is_usr The is_user flag.
   */
  public setUsrIsUsr(is_usr: boolean) {
    this.is_usr.next(is_usr);
    localforage.setItem('is_usr', is_usr);
  }

  /**
   * Returns an observable of the is_user flag.
   * @returns Observable<boolean>
   */
  public getUsrIsUsr(): Observable<boolean> {
    return this.is_usr.asObservable();
  }

  /**
   * Sets the is_admin flag and stores it in IndexedDB.
   * @param is_admin The is_admin flag.
   */
  public setUsrIsAdmin(is_admin: boolean) {
    this.is_admin.next(is_admin);
    localforage.setItem('is_admin', is_admin);
  }

  /**
   * Returns an observable of the is_admin flag.
   * @returns Observable<boolean>
   */
  public getUsrIsAdmin(): Observable<boolean> {
    return this.is_admin.asObservable();
  }

  /**
   * Sets the is_studient flag and stores it in IndexedDB.
   * @param is_studient The is_studient flag.
   */
  public setUsrIsStudient(is_studient: boolean) {
    this.is_studient.next(is_studient);
    localforage.setItem('is_studient', is_studient);
  }

  /**
   * Returns an observable of the is_studient flag.
   * @returns Observable<boolean>
   */
  public getUsrIsStudient(): Observable<boolean> {
    return this.is_studient.asObservable();
  }

  /**
   * Sets the is_tutor flag and stores it in IndexedDB.
   * @param is_tutor The is_tutor flag.
   */
  public setUsrIsTutor(is_tutor: boolean) {
    this.is_tutor.next(is_tutor);
    localforage.setItem('is_tutor', is_tutor);
  }

  /**
   * Returns an observable of the is_tutor flag.
   * @returns Observable<boolean>
   */
  public getUsrIsTutor(): Observable<boolean> {
    return this.is_tutor.asObservable();
  }

  /**
   * Sets the is_teacher flag and stores it in IndexedDB.
   * @param is_teacher The is_teacher flag.
   */
  public setUsrIsTeacher(is_teacher: boolean) {
    this.is_teacher.next(is_teacher);
    localforage.setItem('is_teacher', is_teacher);
  }

  /**
   * Returns an observable of the is_teacher flag.
   * @returns Observable<boolean>
   */
  public getUsrIsTeacher(): Observable<boolean> {
    return this.is_teacher.asObservable();
  }

  /**
   * Sets the is_partner flag and stores it in IndexedDB.
   * @param is_partner The is_partner flag.
   */
  public setUsrIsPartner(is_partner: boolean) {
    this.is_partner.next(is_partner);
    localforage.setItem('is_partner', is_partner);
  }

  /**
   * Returns an observable of the is_partner flag.
   * @returns Observable<boolean>
   */
  public getUsrIsPartner(): Observable<boolean> {
    return this.is_partner.asObservable();
  }

  /**
   * Sets the is_insured flag and stores it in IndexedDB.
   * @param is_insured The is_insured flag.
   */
  public setUsrIsInsured(is_insured: boolean) {
    this.is_insured.next(is_insured);
    localforage.setItem('is_insured', is_insured);
  }

  /**
   * Returns an observable of the is_insured flag.
   * @returns Observable<boolean>
   */
  public getUsrIsInsured(): Observable<boolean> {
    return this.is_insured.asObservable();
  }

  /**
   * Sets the current component and stores it in IndexedDB.
   * @param current_component The current component.
   */
  public setCurrentComponent(current_component: string) {
    this.current_component.next(current_component);
    localforage.setItem('current_component', current_component);
  }

  /**
   * Returns an observable of the current component.
   * @returns Observable<string>
   */
  public getCurrentComponent(): Observable<string> {
    return this.current_component.asObservable();
  }

  /**
   * Sets the menu disabled status and stores it in IndexedDB.
   * @param menuStatus The menu disabled status.
   */
  public setMenuDisabled(menuStatus: boolean) {
    this.menuDisabled.next(menuStatus);
    localforage.setItem('menu_disabled', menuStatus);
  }

  /**
   * Returns an observable of the menu disabled status.
   * @returns Observable<boolean>
   */
  public getMenuDisabled(): Observable<boolean> {
    return this.menuDisabled.asObservable();
  }

  /**
   * Sets the menu closed status and stores it in IndexedDB.
   * @param menuStatus The menu closed status.
   */
  public setMenuClosed(menuStatus: boolean) {
    this.menuClosed.next(menuStatus);
    localforage.setItem('menu_closed', menuStatus);
  }

  /**
   * Returns an observable of the menu closed status.
   * @returns Observable<boolean>
   */
  public getMenuClosed(): Observable<boolean> {
    return this.menuClosed.asObservable();
  }

  /**
   * Sets the ER privilege and stores it in IndexedDB.
   * @param er The ER privilege.
   */
  public setER(er: boolean) {
    this.er.next(er);
    localforage.setItem('er', er);
  }

  /**
   * Returns an observable of the ER privilege.
   * @returns Observable<boolean>
   */
  public getER(): Observable<boolean> {
    return this.er.asObservable();
  }

  /**
   * Sets the EW privilege and stores it in IndexedDB.
   * @param ew The EW privilege.
   */
  public setEW(ew: boolean) {
    this.ew.next(ew);
    localforage.setItem('ew', ew);
  }

  /**
   * Returns an observable of the EW privilege.
   * @returns Observable<boolean>
   */
  public getEW(): Observable<boolean> {
    return this.ew.asObservable();
  }

  /**
   * Sets the EU privilege and stores it in IndexedDB.
   * @param eu The EU privilege.
   */
  public setEU(eu: boolean) {
    this.eu.next(eu);
    localforage.setItem('eu', eu);
  }

  /**
   * Returns an observable of the EU privilege.
   * @returns Observable<boolean>
   */
  public getEU(): Observable<boolean> {
    return this.eu.asObservable();
  }

  /**
   * Sets the ED privilege and stores it in IndexedDB.
   * @param ed The ED privilege.
   */
  public setED(ed: boolean) {
    this.ed.next(ed);
    localforage.setItem('ed', ed);
  }

  /**
   * Returns an observable of the ED privilege.
   * @returns Observable<boolean>
   */
  public getED(): Observable<boolean> {
    return this.ed.asObservable();
  }

  /**
   * Sets the SR privilege and stores it in IndexedDB.
   * @param sr The SR privilege.
   */
  public setSR(sr: boolean) {
    this.sr.next(sr);
    localforage.setItem('sr', sr);
  }

  /**
   * Returns an observable of the SR privilege.
   * @returns Observable<boolean>
   */
  public getSR(): Observable<boolean> {
    return this.sr.asObservable();
  }

  /**
   * Sets the SW privilege and stores it in IndexedDB.
   * @param sw The SW privilege.
   */
  public setSW(sw: boolean) {
    this.sw.next(sw);
    localforage.setItem('sw', sw);
  }

  /**
   * Returns an observable of the SW privilege.
   * @returns Observable<boolean>
   */
  public getSW(): Observable<boolean> {
    return this.sw.asObservable();
  }

  /**
   * Sets the SU privilege and stores it in IndexedDB.
   * @param su The SU privilege.
   */
  public setSU(su: boolean) {
    this.su.next(su);
    localforage.setItem('su', su);
  }

  /**
   * Returns an observable of the SU privilege.
   * @returns Observable<boolean>
   */
  public getSU(): Observable<boolean> {
    return this.su.asObservable();
  }

  /**
   * Sets the SD privilege and stores it in IndexedDB.
   * @param sd The SD privilege.
   */
  public setSD(sd: boolean) {
    this.sd.next(sd);
    localforage.setItem('sd', sd);
  }

  /**
   * Returns an observable of the SD privilege.
   * @returns Observable<boolean>
   */
  public getSD(): Observable<boolean> {
    return this.sd.asObservable();
  }

  /**
   * Sets the AR privilege and stores it in IndexedDB.
   * @param ar The AR privilege.
   */
  public setAR(ar: boolean) {
    this.ar.next(ar);
    localforage.setItem('ar', ar);
  }

  /**
   * Returns an observable of the AR privilege.
   * @returns Observable<boolean>
   */
  public getAR(): Observable<boolean> {
    return this.ar.asObservable();
  }

  /**
   * Sets the AW privilege and stores it in IndexedDB.
   * @param aw The AW privilege.
   */
  public setAW(aw: boolean) {
    this.aw.next(aw);
    localforage.setItem('aw', aw);
  }

  /**
   * Returns an observable of the AW privilege.
   * @returns Observable<boolean>
   */
  public getAW(): Observable<boolean> {
    return this.aw.asObservable();
  }

  /**
   * Sets the AU privilege and stores it in IndexedDB.
   * @param au The AU privilege.
   */
  public setAU(au: boolean) {
    this.au.next(au);
    localforage.setItem('au', au);
  }

  /**
   * Returns an observable of the AU privilege.
   * @returns Observable<boolean>
   */
  public getAU(): Observable<boolean> {
    return this.au.asObservable();
  }

  /**
   * Sets the AD privilege and stores it in IndexedDB.
   * @param ad The AD privilege.
   */
  public setAD(ad: boolean) {
    this.ad.next(ad);
    localforage.setItem('ad', ad);
  }

  /**
   * Returns an observable of the AD privilege.
   * @returns Observable<boolean>
   */
  public getAD(): Observable<boolean> {
    return this.ad.asObservable();
  }

  /**
   * Sets the IR privilege and stores it in IndexedDB.
   * @param ir The IR privilege.
   */
  public setIR(ir: boolean) {
    this.ir.next(ir);
    localforage.setItem('ir', ir);
  }

  /**
   * Returns an observable of the IR privilege.
   * @returns Observable<boolean>
   */
  public getIR(): Observable<boolean> {
    return this.ir.asObservable();
  }

  /**
   * Sets the IW privilege and stores it in IndexedDB.
   * @param iw The IW privilege.
   */
  public setIW(iw: boolean) {
    this.iw.next(iw);
    localforage.setItem('iw', iw);
  }

  /**
   * Returns an observable of the IW privilege.
   * @returns Observable<boolean>
   */
  public getIW(): Observable<boolean> {
    return this.iw.asObservable();
  }

  /**
   * Sets the IU privilege and stores it in IndexedDB.
   * @param iu The IU privilege.
   */
  public setIU(iu: boolean) {
    this.iu.next(iu);
    localforage.setItem('iu', iu);
  }

  /**
   * Returns an observable of the IU privilege.
   * @returns Observable<boolean>
   */
  public getIU(): Observable<boolean> {
    return this.iu.asObservable();
  }

  /**
   * Sets the ID privilege and stores it in IndexedDB.
   * @param id The ID privilege.
   */
  public setID(id: boolean) {
    this.id.next(id);
    localforage.setItem('id', id);
  }

  /**
   * Returns an observable of the ID privilege.
   * @returns Observable<boolean>
   */
  public getID(): Observable<boolean> {
    return this.id.asObservable();
  }

  /**
   * Sets the date out value and stores it in IndexedDB.
   * @param dateOut The date out value.
   */
  public setDateOut(dateOut: number) {
    this.dateOut.next(dateOut);
    localforage.setItem('date_out', dateOut);
  }

  /**
   * Returns an observable of the date out value.
   * @returns Observable<number>
   */
  public getDateOut(): Observable<number> {
    return this.dateOut.asObservable();
  }

  /**
   * Sets the PayPal currency and stores it in IndexedDB.
   * @param paypal_divisa The PayPal currency.
   */
  public setpaypalDivisa(paypal_divisa: string) {
    this.paypal_divisa.next(paypal_divisa);
    localforage.setItem('paypal_divisa', paypal_divisa);
  }

  /**
   * Returns an observable of the PayPal currency.
   * @returns Observable<string>
   */
  public getPaypalDivisa(): Observable<string> {
    return this.paypal_divisa.asObservable();
  }

  /**
   * Removes the PayPal currency from IndexedDB.
   * @returns Promise<void>
   */
  public async removePaypalDivisa(): Promise<void> {
    await localforage.removeItem('paypal_divisa');
  }

  /**
   * Sets the PayPal amount and stores it in IndexedDB.
   * @param paypal_amount The PayPal amount.
   */
  public setpaypalAmount(paypal_amount: string) {
    this.paypal_amount.next(paypal_amount);
    localforage.setItem('paypal_amount', paypal_amount);
  }

  /**
   * Returns an observable of the PayPal amount.
   * @returns Observable<string>
   */
  public getPaypalAmount(): Observable<string> {
    return this.paypal_amount.asObservable();
  }

  /**
   * Removes the PayPal amount from IndexedDB.
   * @returns Promise<void>
   */
  public async removePaypalAmount(): Promise<void> {
    await localforage.removeItem('paypal_amount');
  }

  /**
   * Sets the PayPal quantity order and stores it in IndexedDB.
   * @param paypal_qtt_order The PayPal quantity order.
   */
  public setPaypalQttOrder(paypal_qtt_order: string) {
    this.paypal_qtt_order.next(paypal_qtt_order);
    localforage.setItem('paypal_qtt_order', paypal_qtt_order);
  }

  /**
   * Returns an observable of the PayPal quantity order.
   * @returns Observable<string>
   */
  public getPaypalQttOrder(): Observable<string> {
    return this.paypal_qtt_order.asObservable();
  }

  /**
   * Removes the PayPal quantity order from IndexedDB.
   * @returns Promise<void>
   */
  public async removeQttOrder(): Promise<void> {
    await localforage.removeItem('paypal_qtt_order');
  }

  /**
   * Sets the PayPal order subject and stores it in IndexedDB.
   * @param paypal_order_subject The PayPal order subject.
   */
  public setPaypalOrderSubject(paypal_order_subject: string) {
    this.paypal_order_subject.next(paypal_order_subject);
    localforage.setItem('paypal_order_subject', paypal_order_subject);
  }

  /**
   * Returns an observable of the PayPal order subject.
   * @returns Observable<string>
   */
  public getPaypalOrderSubject(): Observable<string> {
    return this.paypal_order_subject.asObservable();
  }

  /**
   * Removes the PayPal order subject from IndexedDB.
   * @returns Promise<void>
   */
  public async removePaypalOrderSubject(): Promise<void> {
    await localforage.removeItem('paypal_order_subject');
  }

  /**
   * Sets the line ID and stores it in IndexedDB.
   * @param line_id The line ID.
   */
  public setLineId(line_id: number) {
    this.line_id.next(line_id);
    localforage.setItem('line_id', line_id);
  }

  /**
   * Returns an observable of the line ID.
   * @returns Observable<number>
   */
  public getLineId(): Observable<number> {
    return this.line_id.asObservable();
  }

  /**
   * Removes the line ID from IndexedDB.
   * @returns Promise<void>
   */
  public async removeLineId(): Promise<void> {
    await localforage.removeItem('line_id');
  }

  /**
   * Sets the from component value and stores it in IndexedDB.
   * @param from_component The from component value.
   */
  public setFromComponent(from_component: string) {
    this.from_component.next(from_component);
    localforage.setItem('from_component', from_component);
  }

  /**
   * Returns an observable of the from component value.
   * @returns Observable<string>
   */
  public getFromComponent(): Observable<string> {
    return this.from_component.asObservable();
  }

  /**
   * Removes the from component value from IndexedDB.
   * @returns Promise<void>
   */
  public async removeFromComponent(): Promise<void> {
    await localforage.removeItem('from_component');
  }

  /**
   * Sets the auxiliary array and stores it in IndexedDB.
   * @param value The auxiliary array.
   */
  public setAuxArray(value: Array<any>) {
    this.auxArray.next(value);
    localforage.setItem('aux_array', value);
  }

  /**
   * Returns an observable of the auxiliary array.
   * @returns Observable<Array<any>>
   */
  public getAuxArray(): Observable<Array<any>> {
    return this.auxArray.asObservable();
  }

  /**
   * Removes the auxiliary array from IndexedDB.
   * @returns Promise<void>
   */
  public async removeAuxArray(): Promise<void> {
    await localforage.removeItem('aux_array');
  }

  /**
   * Sets the auxiliary JSON object and stores it in IndexedDB.
   * @param value The auxiliary JSON object.
   */
  public setAuxJson(value: any) {
    this.auxJson.next(value);
    localforage.setItem('aux_json', value);
  }

  /**
   * Returns an observable of the auxiliary JSON object.
   * @returns Observable<any>
   */
  public getAuxJson(): Observable<any> {
    return this.auxJson.asObservable();
  }

  /**
   * Removes the auxiliary JSON object from IndexedDB.
   * @returns Promise<void>
   */
  public async removeAuxJson(): Promise<void> {
    await localforage.removeItem('aux_json');
  }

  /**
   * Returns an observable of the cc_only flag.
   * @returns Observable<boolean>
   */
  public getCcOnly(): Observable<boolean> {
    return this.cc_only.asObservable();
  }

  /**
   * Sets the cc_only flag and stores it in IndexedDB.
   * @param cc_only The cc_only flag.
   */
  public setCcOnly(cc_only: boolean) {
    this.cc_only.next(cc_only);
    localforage.setItem('cc_only', cc_only);
  }

  /**
   * Returns an observable of the ce_only flag.
   * @returns Observable<boolean>
   */
  public getCeOnly(): Observable<boolean> {
    return this.ce_only.asObservable();
  }

  /**
   * Sets the ce_only flag and stores it in IndexedDB.
   * @param ce_only The ce_only flag.
   */
  public setCeOnly(ce_only: boolean) {
    this.ce_only.next(ce_only);
    localforage.setItem('ce_only', ce_only);
  }

  /**
   * Returns an observable of the cm_only flag.
   * @returns Observable<boolean>
   */
  public getCmOnly(): Observable<boolean> {
    return this.cm_only.asObservable();
  }

  /**
   * Sets the cm_only flag and stores it in IndexedDB.
   * @param cm_only The cm_only flag.
   */
  public setCmOnly(cm_only: boolean) {
    this.cm_only.next(cm_only);
    localforage.setItem('cm_only', cm_only);
  }

  /**
   * Returns an observable of the ct_only flag.
   * @returns Observable<boolean>
   */
  public getCtOnly(): Observable<boolean> {
    return this.ct_only.asObservable();
  }

  /**
   * Sets the ct_only flag and stores it in IndexedDB.
   * @param ct_only The ct_only flag.
   */
  public setCtOnly(ct_only: boolean) {
    this.ct_only.next(ct_only);
    localforage.setItem('ct_only', ct_only);
  }

  /**
   * Returns an observable of the ch_only flag.
   * @returns Observable<boolean>
   */
  public getChOnly(): Observable<boolean> {
    return this.ch_only.asObservable();
  }

  /**
   * Sets the ch_only flag and stores it in IndexedDB.
   * @param ch_only The ch_only flag.
   */
  public setChOnly(ch_only: boolean) {
    this.ch_only.next(ch_only);
    localforage.setItem('ch_only', ch_only);
  }

  /**
   * Returns an observable of the cea_only flag.
   * @returns Observable<boolean>
   */
  public getCeaOnly(): Observable<boolean> {
    return this.cea_only.asObservable();
  }

  /**
   * Sets the cea_only flag and stores it in IndexedDB.
   * @param cea_only The cea_only flag.
   */
  public setCeaOnly(cea_only: boolean) {
    this.cea_only.next(cea_only);
    localforage.setItem('cea_only', cea_only);
  }

  /**
   * Returns an observable of the cpa_only flag.
   * @returns Observable<boolean>
   */
  public getCpaOnly(): Observable<boolean> {
    return this.cpa_only.asObservable();
  }

  /**
   * Sets the cpa_only flag and stores it in IndexedDB.
   * @param cpa_only The cpa_only flag.
   */
  public setCpaOnly(cpa_only: boolean) {
    this.cpa_only.next(cpa_only);
    localforage.setItem('cpa_only', cpa_only);
  }

  /**
   * Returns an observable of the ces_only flag.
   * @returns Observable<boolean>
   */
  public getCesOnly(): Observable<boolean> {
    return this.ces_only.asObservable();
  }

  /**
   * Sets the ces_only flag and stores it in IndexedDB.
   * @param ces_only The ces_only flag.
   */
  public setCesOnly(ces_only: boolean) {
    this.ces_only.next(ces_only);
    localforage.setItem('ces_only', ces_only);
  }

  /**
   * Returns an observable of the cps_only flag.
   * @returns Observable<boolean>
   */
  public getCpsOnly(): Observable<boolean> {
    return this.cps_only.asObservable();
  }

  /**
   * Sets the cps_only flag and stores it in IndexedDB.
   * @param cps_only The cps_only flag.
   */
  public setCpsOnly(cps_only: boolean) {
    this.cps_only.next(cps_only);
    localforage.setItem('cps_only', cps_only);
  }

  /**
   * Returns an observable of the cei_only flag.
   * @returns Observable<boolean>
   */
  public getCeiOnly(): Observable<boolean> {
    return this.cei_only.asObservable();
  }

  /**
   * Sets the cei_only flag and stores it in IndexedDB.
   * @param cei_only The cei_only flag.
   */
  public setCeiOnly(cei_only: boolean) {
    this.cei_only.next(cei_only);
    localforage.setItem('cei_only', cei_only);
  }

  /**
   * Returns an observable of the cpi_only flag.
   * @returns Observable<boolean>
   */
  public getCpiOnly(): Observable<boolean> {
    return this.cpi_only.asObservable();
  }

  /**
   * Sets the cpi_only flag and stores it in IndexedDB.
   * @param cpi_only The cpi_only flag.
   */
  public setCpiOnly(cpi_only: boolean) {
    this.cpi_only.next(cpi_only);
    localforage.setItem('cpi_only', cpi_only);
  }

  /**
   * Returns an observable of the cva_only flag.
   * @returns Observable<boolean>
   */
  public getCvaOnly(): Observable<boolean> {
    return this.cva_only.asObservable();
  }

  /**
   * Sets the cva_only flag and stores it in IndexedDB.
   * @param cva_only The cva_only flag.
   */
  public setCvaOnly(cva_only: boolean) {
    this.cva_only.next(cva_only);
    localforage.setItem('cva_only', cva_only);
  }

  /**
   * Returns an observable of the e_licenced flag.
   * @returns Observable<boolean>
   */
  public getELicenced(): Observable<boolean> {
    return this.e_licenced.asObservable();
  }

  /**
   * Sets the e_licenced flag and stores it in IndexedDB.
   * @param e_licenced The e_licenced flag.
   */
  public setELicenced(e_licenced: boolean) {
    this.e_licenced.next(e_licenced);
    localforage.setItem('e_licenced', e_licenced);
  }

  /**
   * Returns an observable of the s_licenced flag.
   * @returns Observable<boolean>
   */
  public getSLicenced(): Observable<boolean> {
    return this.s_licenced.asObservable();
  }

  /**
   * Sets the s_licenced flag and stores it in IndexedDB.
   * @param s_licenced The s_licenced flag.
   */
  public setSLicenced(s_licenced: boolean) {
    this.s_licenced.next(s_licenced);
    localforage.setItem('s_licenced', s_licenced);
  }

  /**
   * Returns an observable of the a_licenced flag.
   * @returns Observable<boolean>
   */
  public getALicenced(): Observable<boolean> {
    return this.a_licenced.asObservable();
  }

  /**
   * Sets the a_licenced flag and stores it in IndexedDB.
   * @param a_licenced The a_licenced flag.
   */
  public setALicenced(a_licenced: boolean) {
    this.a_licenced.next(a_licenced);
    localforage.setItem('a_licenced', a_licenced);
  }

  /**
   * Returns an observable of the i_licenced flag.
   * @returns Observable<boolean>
   */
  public getILicenced(): Observable<boolean> {
    return this.i_licenced.asObservable();
  }

  /**
   * Sets the i_licenced flag and stores it in IndexedDB.
   * @param i_licenced The i_licenced flag.
   */
  public setILicenced(i_licenced: boolean) {
    this.i_licenced.next(i_licenced);
    localforage.setItem('i_licenced', i_licenced);
  }

  /**
   * Returns an observable of the application language.
   * @returns Observable<string>
   */
  public getAppLang(): Observable<string> {
    return this.appLang.asObservable();
  }

  /**
   * Retrieves the application language directly from IndexedDB.
   * @returns Promise<string | null>
   */
  public async getAppLangAsync(): Promise<string | null> {
    return await localforage.getItem('app_lang');
  }

  /**
   * Sets the application language and stores it in IndexedDB.
   * @param appLang The application language.
   */
  public setAppLang(appLang: string) {
    this.appLang.next(appLang);
    localforage.setItem('app_lang', appLang);
  }

  /**
   * Returns an observable of the user's registration date.
   * @returns Observable<string>
   */
  public getUsrFechaAlta(): Observable<string> {
    return this.usrFechaAlta.asObservable();
  }

  /**
   * Sets the user's registration date and stores it in IndexedDB.
   * @param usr_fecha_alta The user's registration date.
   */
  public setUsrFechaAlta(usr_fecha_alta: string) {
    this.usrFechaAlta.next(usr_fecha_alta);
    localforage.setItem('usr_fecha_alta', usr_fecha_alta);
  }

  /**
   * Returns an observable of the user's deactivation date.
   * @returns Observable<string>
   */
  public getUsrFechaBaja(): Observable<string> {
    return this.usrFechaBaja.asObservable();
  }

  /**
   * Sets the user's deactivation date and stores it in IndexedDB.
   * @param usr_fecha_baja The user's deactivation date.
   */
  public setUsrFechaBaja(usr_fecha_baja: string) {
    this.usrFechaBaja.next(usr_fecha_baja);
    localforage.setItem('usr_fecha_baja', usr_fecha_baja);
  }

  /**
   * Returns an observable of the integration ID.
   * @returns Observable<number>
   */
  public getIdIntegracion(): Observable<number> {
    return this.id_integracion.asObservable();
  }

  /**
   * Sets the integration ID and stores it in IndexedDB.
   * @param id_integracion The integration ID.
   */
  public setIdIntegracion(id_integracion: number) {
    this.id_integracion.next(id_integracion);
    localforage.setItem('id_integracion', id_integracion);
  }

  /**
   * Gets the relogin redirect status as an observable.
   * @returns An observable that emits the current relogin redirect status.
   */
  public getReloginRedirectStatus(): Observable<boolean> {
    return this.redirecttorelogin.asObservable();
  }

  /**
   * Sets the relogin redirect status.
   * @param redirecttorelogin The new relogin redirect status.
   */
  public setReloginRedirectStatus(redirecttorelogin: boolean) {
    this.redirecttorelogin.next(redirecttorelogin);
    localforage.setItem('redirecttorelogin', redirecttorelogin);
  }

  /**
   * Gets the insurance model as an observable.
   * @returns An observable that emits the current insurance model.
   */
  public getModeloSeguro(): Observable<number> {
    return this.modelo_seguro.asObservable();
  }

  /**
   * Sets the insurance model.
   * @param modelo_seguro The new insurance model.
   */
  public setModeloSeguro(modelo_seguro: number) {
    this.modelo_seguro.next(modelo_seguro);
    localforage.setItem('modelo_seguro', modelo_seguro);
  }

  /**
   * Gets the subdomain as an observable.
   * @returns An observable that emits the current subdomain.
   */
  public getSubdomain(): Observable<string> {
    return this.subdomain.asObservable();
  }

  /**
   * Sets the subdomain.
   * @param subdomain The new subdomain.
   */
  public setSubdomain(subdomain: string) {
    this.subdomain.next(subdomain);
    localforage.setItem('subdomain', subdomain);
  }

  /**
   * Gets the vex layout as an observable.
   * @returns An observable that emits the current vex layout.
   */
  public geVexLayout(): Observable<string> {
    return this.layout.asObservable();
  }

  /**
   * Sets the vex layout.
   * @param layout The layout name.
   */
  public setVexLayout(layout: string): Observable<string> {
    this.layout.next(layout);
    return from(localforage.setItem('layout', layout));
  }

  /**
   * Gets the light or dark mode as an observable.
   * @returns An observable that emits the current light or dark mode.
   */
  public geVexColorScheme(): Observable<string> {
    return this.colorScheme.asObservable();
  }

  /**
   * Sets the light or dark mode.
   * @param colorScheme The light or dark mode.
   */
  public setVexColorScheme(colorScheme: string): Observable<string> {
    this.colorScheme.next(colorScheme);
    return from(localforage.setItem('colorScheme', colorScheme));
  }

  /**
   * Gets the template theme to be set as an observable.
   * @returns An observable that emits the current themplate set.
   */
  public geVexThemeClassName(): Observable<string> {
    return this.themeClassName.asObservable();
  }

  /**
   * Sets the template theme
   * @param themeClassName The light or dark mode.
   */
  public setVexThemeClassName(themeClassName: string): Observable<string> {
    this.themeClassName.next(themeClassName);
    return from(localforage.setItem('themeClassName', themeClassName));
  }

  /**
   * Gets the radious of button template as an observable.
   * @returns An observable that emits the current radious set.
   */
  public geVexValue(): Observable<number> {
    return this.value.asObservable();
  }

  /**
   * Sets the radious buttons of template
   * @param value The value radious button template.
   */
  public setVexValue(value: number): Observable<number> {
    this.value.next(value);
    return from(localforage.setItem('value', value));
  }

  /**
   * Gets the unit of radious button template as an observable.
   * @returns An observable that emits the unit of radious buttons set.
   */
  public geVexUnit(): Observable<string> {
    return this.unit.asObservable();
  }

  /**
   * Sets the unit of radious buttons of template
   * @param unit The unit radious button template.
   */
  public setVexUnit(unit: string): Observable<string> {
    this.unit.next(unit);
    return from(localforage.setItem('unit', unit));
  }

  /**
   * Gets the ltr or rtl mode as an observable.
   * @returns An observable that emits the current ltr or rtl mode.
   */
  public getVexDirection(): Observable<string> {
    return this.direction.asObservable();
  }

  /**
   * Sets the ltr or rtl mode.
   * @param vex_rtl The ltr or rtl mode.
   */
  public setVexDirection(direction: string): Observable<string> {
    this.direction.next(direction);
    return from(localforage.setItem('direction', direction));
  }

  /**
   * Gets the toolbar position as an observable.
   * @returns An observable that emits the current toolbar position.
   */
  public getVexToolbarPosition(): Observable<string> {
    return this.toolbarPosition.asObservable();
  }

  /**
   * Sets position of toolbar.
   * @param toolbarPosition The position of toolbar.
   */
  public setVexToolbarPosition(toolbarPosition: string): Observable<string> {
    this.toolbarPosition.next(toolbarPosition);
    return from(localforage.setItem('toolbarPosition', toolbarPosition));
  }

  /**
   * Gets the footerVisible value as an observable.
   * @returns An observable that emits the footerVisible value.
   */
  public getVexFooterVisible(): Observable<boolean> {
    return this.footerVisible.asObservable();
  }

  /**
   * Sets the footerVisible value.
   * @param footerVisible The footerVisible value.
   */
  public setVexFooterVisible(footerVisible: boolean): Observable<boolean> {
    this.footerVisible.next(footerVisible);
    return from(localforage.setItem('footerVisible', footerVisible));
  }

  /**
   * Gets the footer position value as an observable.
   * @returns An observable that emits the current footer position value.
   */
  public getVexFooterPosition(): Observable<string> {
    return this.footerPosition.asObservable();
  }

  /**
   * Sets the footer position value.
   * @param footerPosition The footer position value.
   */
  public setVexFooterPosition(footerPosition: string): Observable<string> {
    this.footerPosition.next(footerPosition);
    return from(localforage.setItem('footerPosition', footerPosition));
  }

  /**
   * Initializes default values in local forage including usr template styles.
   */
  initializeValues() {
    localforage.setItem('cc_only', this.cc_only);
    localforage.setItem('ce_only', this.ce_only);
    localforage.setItem('cm_only', this.cm_only);
    localforage.setItem('ct_only', this.ct_only);
    localforage.setItem('ch_only', this.ch_only);
    localforage.setItem('cea_only', this.cea_only);
    localforage.setItem('cpa_only', this.cpa_only);
    localforage.setItem('ces_only', this.ces_only);
    localforage.setItem('cps_only', this.cps_only);
    localforage.setItem('cei_only', this.cei_only);
    localforage.setItem('cpi_only', this.cpi_only);
    localforage.setItem('cva_only', this.cva_only);
    localforage.setItem('menu_disabled', false);
    localforage.setItem('menu_closed', false);
  }

  /**
   * Retrieves user information from local storage and updates the respective observables.
   */
  getUsrInfo() {
    localforage
      .getItem('id_user')
      .then((value: any) => this.id_user.next(value));
    localforage.getItem('nombre').then((value: any) => this.nombre.next(value));
    localforage.getItem('email').then((value: any) => this.email.next(value));
    localforage.getItem('foto').then((value: any) => this.foto.next(value));
    localforage
      .getItem('is_admin')
      .then((value: any) => this.is_admin.next(value));
    localforage.getItem('is_usr').then((value: any) => this.is_usr.next(value));
    localforage
      .getItem('is_studient')
      .then((value: any) => this.is_studient.next(value));
    localforage
      .getItem('is_tutor')
      .then((value: any) => this.is_tutor.next(value));
    localforage
      .getItem('is_teacher')
      .then((value: any) => this.is_teacher.next(value));
    localforage
      .getItem('is_partner')
      .then((value: any) => this.is_partner.next(value));
    localforage
      .getItem('is_insured')
      .then((value: any) => this.is_insured.next(value));
    localforage
      .getItem('modelo_seguro')
      .then((value: any) => this.modelo_seguro.next(value));
    localforage
      .getItem('subdomain')
      .then((value: any) => this.subdomain.next(value));
  }

  /**
   * Retrieves user privileges from local storage and updates the respective observables.
   */
  getUsrPrivileges() {
    localforage.getItem('er').then((value: any) => this.er.next(value));
    localforage.getItem('ew').then((value: any) => this.ew.next(value));
    localforage.getItem('eu').then((value: any) => this.eu.next(value));
    localforage.getItem('ed').then((value: any) => this.ed.next(value));
    localforage.getItem('sr').then((value: any) => this.sr.next(value));
    localforage.getItem('sw').then((value: any) => this.sw.next(value));
    localforage.getItem('su').then((value: any) => this.su.next(value));
    localforage.getItem('sd').then((value: any) => this.sd.next(value));
    localforage.getItem('ar').then((value: any) => this.ar.next(value));
    localforage.getItem('aw').then((value: any) => this.aw.next(value));
    localforage.getItem('au').then((value: any) => this.au.next(value));
    localforage.getItem('ad').then((value: any) => this.ad.next(value));
    localforage.getItem('ir').then((value: any) => this.ir.next(value));
    localforage.getItem('iw').then((value: any) => this.iw.next(value));
    localforage.getItem('iu').then((value: any) => this.iu.next(value));
    localforage.getItem('id').then((value: any) => this.id.next(value));
  }

  /**
   * Retrieves additional information from local storage and updates the respective observables.
   */
  getOtherInfo() {
    localforage
      .getItem('current_component')
      .then((value: any) => this.current_component.next(value));
    localforage
      .getItem('date_out')
      .then((value: any) => this.dateOut.next(value));
    localforage
      .getItem('paypal_divisa')
      .then((value: any) => this.paypal_divisa.next(value));
    localforage
      .getItem('paypal_amount')
      .then((value: any) => this.paypal_amount.next(value));
    localforage
      .getItem('paypal_qtt_order')
      .then((value: any) => this.paypal_qtt_order.next(value));
    localforage
      .getItem('paypal_order_subject')
      .then((value: any) => this.paypal_order_subject.next(value));
    localforage
      .getItem('line_id')
      .then((value: any) => this.line_id.next(value));
    localforage
      .getItem('from_component')
      .then((value: any) => this.from_component.next(value));
    localforage
      .getItem('aux_array')
      .then((value: any) => this.auxArray.next(value));
    localforage
      .getItem('aux_json')
      .then((value: any) => this.auxJson.next(value));
    localforage.getItem('menu_disabled').then((value: any) => {
      this.menuDisabled.next(value);
    });
    localforage.getItem('menu_closed').then((value: any) => {
      this.menuClosed.next(value);
    });
    localforage
      .getItem('e_licenced')
      .then((value: any) => this.e_licenced.next(value));
    localforage
      .getItem('s_licenced')
      .then((value: any) => this.s_licenced.next(value));
    localforage
      .getItem('a_licenced')
      .then((value: any) => this.a_licenced.next(value));
    localforage
      .getItem('i_licenced')
      .then((value: any) => this.i_licenced.next(value));
    localforage
      .getItem('app_lang')
      .then((value: any) => this.appLang.next(value));
    localforage
      .getItem('usr_fecha_alta')
      .then((value: any) => this.usrFechaAlta.next(value));
    localforage
      .getItem('usr_fecha_baja')
      .then((value: any) => this.usrFechaBaja.next(value));
    localforage
      .getItem('id_integracion')
      .then((value: any) => this.id_integracion.next(value));
    localforage
      .getItem('divisa')
      .then((value: any) => this.divisa.next(value || 'EUR'));
  }

  /**
   * Sets the currency code and stores it in IndexedDB.
   * @param divisa The ISO 4217 currency code (EUR, USD, ...).
   */
  public setDivisa(divisa: string) {
    this.divisa.next(divisa);
    localforage.setItem('divisa', divisa);
  }

  /**
   * Returns an observable of the currency code.
   * @returns Observable<string>
   */
  public getDivisa(): Observable<string> {
    return this.divisa.asObservable();
  }

  loadUsrStyles() {
    localforage.getItem('layout').then((value: any) => {
      if (!value) value = 'apollo';
      this.layout.next(value);
      this._vexConfigService.setConfig(value);
    });

    localforage.getItem('colorScheme').then((value: any) => {
      if (!value) value = 'light';
      this.colorScheme.next(value);
      this._vexConfigService.updateConfig({
        style: {
          colorScheme: value
        }
      });
    });

    localforage.getItem('themeClassName').then((value: any) => {
      if (!value) value = 'vex-theme-default';
      this.themeClassName.next(value);
      this._vexConfigService.updateConfig({
        style: {
          themeClassName: value
        }
      });
    });

    localforage.getItem('value').then((value: any) => {
      if (!value) value = '1';
      this.value.next(value);
      localforage.getItem('unit').then((unit: any) => {
        this._vexConfigService.updateConfig({
          style: {
            borderRadius: { value: value, unit: unit }
          }
        });
      });
    });

    localforage.getItem('direction').then((value: any) => {
      if (!value) value = 'ltr';
      this.direction.next(value);
      this._vexConfigService.updateConfig({ direction: value });
    });

    localforage.getItem('toolbarPosition').then((value: any) => {
      if (!value) value = 'fixed';
      this.toolbarPosition.next(value);
      this._vexConfigService.updateConfig({
        toolbar: {
          fixed: value
        }
      });
    });

    localforage.getItem('footerVisible').then((value: any) => {
      if (value === null) value = true;
      this.footerVisible.next(value);
      this._vexConfigService.updateConfig({
        footer: {
          visible: value
        }
      });
    });

    localforage.getItem('footerPosition').then((value: any) => {
      if (!value) value = 'fixed';
      this.footerPosition.next(value);
      this._vexConfigService.updateConfig({
        footer: {
          fixed: value
        }
      });
    });
  }
}
