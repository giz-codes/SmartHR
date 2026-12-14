import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SearchContextService {
  readonly employeeQuery = signal<string | null>(null);

  setEmployeeQuery(query: string | null): void {
    this.employeeQuery.set(query);
  }

  consumeEmployeeQuery(): string | null {
    const value = this.employeeQuery();
    this.employeeQuery.set(null);
    return value;
  }
}
