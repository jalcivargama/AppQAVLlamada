import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThirdPhoneComponent } from './third-phone.component';

describe('ThirdPhoneComponent', () => {
  let component: ThirdPhoneComponent;
  let fixture: ComponentFixture<ThirdPhoneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThirdPhoneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThirdPhoneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
