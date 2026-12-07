import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the application shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('opens the module dropdown and closes it with Escape', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector('.menu-toggle') as HTMLButtonElement;

    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    fixture.detectChanges();

    const links = Array.from(root.querySelectorAll('.dropdown-menu a'))
      .map((link) => link.textContent?.trim());
    expect(links).toEqual(['Autores', 'Libros', 'Géneros', 'Préstamos']);
    expect(button.getAttribute('aria-expanded')).toBe('true');

    root.querySelector('.app-shell')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.dropdown-menu')).toBeNull();
  });
});
