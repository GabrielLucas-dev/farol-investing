import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainAssets } from './main-assets';

describe('MainAssets', () => {
  let component: MainAssets;
  let fixture: ComponentFixture<MainAssets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainAssets],
    }).compileComponents();

    fixture = TestBed.createComponent(MainAssets);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
