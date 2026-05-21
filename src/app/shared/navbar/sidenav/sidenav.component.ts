import { Component, ViewChild, AfterViewInit } from '@angular/core';
import {MatSidenav, MatSidenavModule} from '@angular/material/sidenav';
import {MatListModule} from '@angular/material/list';
import { SnavService } from '../../../services/snav/snav.service';

@Component({
  selector: 'app-sidenav',
  standalone: true,
  imports: [MatSidenavModule, MatListModule],
  templateUrl: './sidenav.component.html',
  styleUrl: './sidenav.component.scss'
})
export class SidenavComponent implements AfterViewInit {

  @ViewChild('snav') snav!: MatSidenav;

  constructor(private snavService: SnavService){}

  ngAfterViewInit(): void {
    this.snavService.setSnav(this.snav);
  }
}
