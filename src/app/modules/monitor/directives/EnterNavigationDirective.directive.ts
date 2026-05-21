import { DOCUMENT } from '@angular/common';
import { Directive, ElementRef, HostListener, Inject, NgZone } from '@angular/core';
import { MatSelect } from '@angular/material/select';

@Directive({
  selector: '[EnterNavigationDirective]',
  standalone: true,
})
export class EnterNavigationDirective {
  constructor(
    private el: ElementRef,
    private zone: NgZone,
    @Inject(DOCUMENT) private document: Document
  ) {}

  @HostListener('focusin', ['$event'])
  handleFocusIn(event: FocusEvent) {
    const currentElement = event.target as HTMLElement;
    if (this.isMatSelect(currentElement)) {
      this.openMatSelect(currentElement);
    }
  }

  @HostListener('keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();

      const currentElement = event.target as HTMLElement;
      const form = currentElement.closest('form');
      if (!form) return;

      // Obtener todos los elementos interactivos excluyendo los que son readonly o disabled
      const focusableElements = Array.from(
        form.querySelectorAll(
          'input, select, textarea, button, mat-select, [tabindex]:not([tabindex="-1"])'
        )
      ) as HTMLElement[];

      const filteredElements = focusableElements.filter(
        (el) => !(el.hasAttribute('readonly') || el.hasAttribute('disabled'))
      );

      const currentIndex = filteredElements.indexOf(currentElement);
      let nextIndex = currentIndex + 1;

      while (nextIndex < filteredElements.length && this.shouldSkipElement(filteredElements[nextIndex])) {
        nextIndex++; // Saltar elementos readonly o disabled
      }

      if (this.isMatSelect(currentElement)) {
        this.closeMatSelectAndMoveToNext(currentElement, filteredElements, nextIndex);
      } else {
        this.moveToNextElement(filteredElements, nextIndex);
      }
    }
  }

  private isMatSelect(element: HTMLElement): boolean {
    return element.tagName.toLowerCase() === 'mat-select' || element.classList.contains('mat-select');
  }

  private openMatSelect(element: HTMLElement) {
    setTimeout(() => {
      const matSelectInstance = this.getMatSelectInstance(element);
      if (matSelectInstance) {
        this.zone.run(() => matSelectInstance.open());
      }
    }, 250);
  }

  private closeMatSelectAndMoveToNext(element: HTMLElement, focusableElements: HTMLElement[], nextIndex: number) {
    const matSelectInstance = this.getMatSelectInstance(element);
    if (matSelectInstance) {
      this.zone.run(() => {
        matSelectInstance.close();
        this.moveToNextElement(focusableElements, nextIndex);
      });
    }
  }

  private moveToNextElement(elements: HTMLElement[], index: number) {
    if (index < elements.length) {
      const nextElement = elements[index];
      nextElement.focus();
      if (this.isMatSelect(nextElement)) {
        this.openMatSelect(nextElement);
      }
    } else {
      const submitButton = this.document.querySelector('button[type="submit"]') as HTMLElement;
      if (submitButton) {
        submitButton.click();
      }
    }
  }

  private shouldSkipElement(element: HTMLElement): boolean {
    return element.hasAttribute('readonly') || element.hasAttribute('disabled');
  }

  private getMatSelectInstance(element: HTMLElement): MatSelect | null {
    try {
      return (window as any).ng?.getComponent(element) as MatSelect | null;
    } catch {
      return null;
    }
  }
}

