import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[CheckboxNavigation]',
  standalone: true,
})
export class CheckboxNavigationDirective {
  constructor(private el: ElementRef) {}


  @HostListener('keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    const currentElement = this.el.nativeElement;

    const container = currentElement.parentElement?.parentElement;
    if (!container) return;

    const checkboxes = container.querySelectorAll('mat-checkbox input');

    const checkboxArray = Array.from(checkboxes);

    const currentIndex = checkboxArray.indexOf(currentElement.querySelector('input'));

    let newIndex = currentIndex;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      newIndex = (currentIndex + 1) % checkboxArray.length;
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      newIndex = (currentIndex - 1 + checkboxArray.length) % checkboxArray.length;
    }

    if (checkboxArray[newIndex]) {
      (checkboxArray[newIndex] as HTMLElement).focus();
    }
  }
}
