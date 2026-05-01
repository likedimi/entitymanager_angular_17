import { Component } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { TranslateModule, TranslateService } from "@ngx-translate/core";

@Component({
    selector: 'vex-unauthorized',
    templateUrl: './unauthorized.component.html',
    styleUrl: './unauthorized.component.scss',
    standalone: true,
    imports: [
        MatIconModule,
        TranslateModule
    ]
})
export class UnauthorizedComponent {

    constructor(
        protected translate: TranslateService
    ) {}
}