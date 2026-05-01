import { Direction, Directionality } from '@angular/cdk/bidi';
import { EventEmitter, Injectable, OnDestroy } from '@angular/core';
import { VexConfigService } from '@vex/config/vex-config.service';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CustomDirectionality implements Directionality, OnDestroy {
  private readonly _subscription: Subscription;
  readonly change = new EventEmitter<Direction>();

  private _value: Direction;

  get value(): Direction {
    return this._value;
  }

  set value(value: Direction) {
    this._value = value;
    this.change.emit(this._value);
  }

  constructor(private readonly configService: VexConfigService) {
    // Set initial value
    this._value = this.configService.currentDirection;

    // Subscribe to changes
    this._subscription = this.configService
      .select((config) => config.direction)
      .subscribe((direction) => {
        this.value = direction;
      });
  }

  ngOnDestroy() {
    this._subscription.unsubscribe();
    this.change.complete();
  }
}