export function disableTabKey() {
  document.addEventListener('keydown', eventKeyTab);
}

export function enableTabKey() {
  document.removeEventListener('keydown', eventKeyTab);
}

function eventKeyTab(event: KeyboardEvent) {
  if(event.key === 'Tab') {
    event.preventDefault();
    event.stopPropagation();
  }
}

export function validateNumber(event: KeyboardEvent): void {
  const charCode = event.which ? event.which : event.keyCode;
  if (charCode < 48 || charCode > 57) {
    event.preventDefault();
  }
}

export function validateNumberPaste(event: ClipboardEvent): void {
  const clipboardData = event.clipboardData || (window as any).clipboardData;
  const pastedText = clipboardData.getData('text');

  if (!/^\d+$/.test(pastedText)) {
    event.preventDefault();
  }
}

export function validateFloat(event: KeyboardEvent): void {
  const charCode = event.which ? event.which : event.keyCode;
  if ((charCode < 48 || charCode > 57) && charCode !== 46) {
    event.preventDefault();
  }
}

export function validateFloatPaste(event: ClipboardEvent): void {
  const clipboardData = event.clipboardData || (window as any).clipboardData;
  const pastedText = clipboardData.getData('text');

  if (!/^-?\d*(\.\d+)?$/.test(pastedText)) {
    event.preventDefault();
  }
}

export function validateLetters(event: KeyboardEvent): void {
  const charCode = event.which ? event.which : event.keyCode;
  if (!(charCode >= 65 && charCode <= 90) && // Letras mayúsculas
      !(charCode >= 97 && charCode <= 122) && // Letras minúsculas
      charCode !== 32 && // Espacio
      charCode !== 209 && // Ñ mayúscula
      charCode !== 241) { // ñ minúscula
    event.preventDefault();
  }
}

export function validateLettersPaste(event: ClipboardEvent): void {
  const clipboardData = event.clipboardData || (window as any).clipboardData;
  const pastedText = clipboardData.getData('text');

  if (!/^[a-zA-ZñÑ\s]+$/.test(pastedText)) {
    event.preventDefault();
  }
}

export function validateSpecialsCharacters(event: KeyboardEvent): void {
  const accentedChars = [193, 201, 205, 211, 218, 225, 233, 237, 243, 250];
  const charCode = event.which ? event.which : event.keyCode;
  if (!(charCode >= 65 && charCode <= 90) && // Letras mayúsculas
      !(charCode >= 97 && charCode <= 122) && // Letras minúsculas
      !(charCode >= 48 && charCode <= 57) && // Números
      charCode !== 32 && // Espacio
      charCode !== 209 && // Ñ mayúscula
      charCode !== 241) { // ñ minúscula
    event.preventDefault();
    return;
  }

  if (accentedChars.includes(charCode)) {
    event.preventDefault();
  }
}

export function validateSpecialsCharactersPaste(event: ClipboardEvent): void {
  const clipboardData = event.clipboardData || (window as any).clipboardData;
  const pastedText = clipboardData.getData('text');

  if (!/^[a-zA-Z0-9ñÑ\s]+$/.test(pastedText)) {
    event.preventDefault();
  }
}