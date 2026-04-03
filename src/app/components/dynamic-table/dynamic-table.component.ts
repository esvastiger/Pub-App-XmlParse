import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dynamic-container">
      <!-- Handle Objects -->
      <div *ngIf="isObject(data) && !isArray(data)" class="object-section">
        
        <!-- Attributes / Simple Keys -->
        <div *ngIf="hasSimpleKeys(data) || data['@attributes']" class="table-wrapper">
          <h4 *ngIf="label" class="section-title">{{ label }} <span *ngIf="isRoot">— Atributos</span></h4>
          <table class="simple-table">
            <thead>
              <tr>
                <th *ngFor="let key of getAllSimpleKeys(data)">{{ key | uppercase }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td *ngFor="let key of getAllSimpleKeys(data)">
                  {{ getSimpleValue(data, key) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Nested Complex Keys -->
        <div *ngFor="let key of getComplexKeys(data)" class="nested-section">
          <div class="expand-header" (click)="toggle(key)">
            <span class="icon">{{ expanded[key] ? '▼' : '▶' }}</span>
            <span class="label">{{ key }}</span>
            <span class="count" *ngIf="isArray(data[key])">({{ data[key].length }} elementos)</span>
            <span class="count" *ngIf="!isArray(data[key])">(1 elemento)</span>
          </div>
          
          <div *ngIf="expanded[key]" class="nested-content">
            <app-dynamic-table [data]="data[key]" [label]="key"></app-dynamic-table>
          </div>
        </div>
      </div>

      <!-- Handle Arrays -->
      <div *ngIf="isArray(data)" class="array-section">
        <h4 *ngIf="label" class="section-title">{{ label }} ({{ data.length }} elementos)</h4>
        <div class="table-wrapper scrollable">
          <table class="array-table">
            <thead>
              <tr>
                <th *ngFor="let col of getArrayColumns(data)">{{ col | uppercase }}</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of data">
                <td *ngFor="let col of getArrayColumns(data)">
                  <div *ngIf="!isComplex(item[col])">{{ item[col] }}</div>
                  <div *ngIf="isComplex(item[col])">
                    <app-dynamic-table [data]="item[col]"></app-dynamic-table>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Handle Primitives (fallback) -->
      <div *ngIf="!isComplex(data)" class="primitive-value">
        {{ data }}
      </div>
    </div>
  `,
  styles: [`
    .dynamic-container {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 0.9rem;
      color: #333;
    }
    .section-title {
      margin: 15px 0 8px 0;
      color: #555;
      font-weight: 600;
      border-bottom: 2px solid #eee;
      padding-bottom: 4px;
    }
    .table-wrapper {
      margin-bottom: 15px;
      overflow-x: auto;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      background: white;
    }
    .scrollable {
      max-height: 400px;
      overflow-y: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
    }
    th {
      background-color: #f8f9fa;
      color: #444;
      text-align: left;
      padding: 10px;
      border-bottom: 2px solid #eee;
      font-size: 0.8rem;
      letter-spacing: 0.5px;
    }
    td {
      padding: 10px;
      border-bottom: 1px solid #eee;
      vertical-align: top;
    }
    .nested-section {
      margin-top: 8px;
      border: 1px solid #eef0f2;
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 8px;
    }
    .expand-header {
      background-color: #fdfdfe;
      padding: 12px 15px;
      cursor: pointer;
      display: flex;
      align-items: center;
      transition: background 0.2s;
      border-bottom: 1px solid transparent;
    }
    .expand-header:hover {
      background-color: #f5f7fa;
    }
    .expand-header .icon {
      margin-right: 10px;
      font-size: 0.7rem;
      color: #7c4dff;
    }
    .expand-header .label {
      font-weight: 600;
      color: #2c3e50;
    }
    .expand-header .count {
      margin-left: 10px;
      font-size: 0.75rem;
      color: #95a5a6;
    }
    .nested-content {
      padding: 15px;
      background-color: #ffffff;
      border-top: 1px solid #eee;
    }
    .primitive-value {
      padding: 4px 8px;
    }
  `]
})
export class DynamicTableComponent {
  @Input() data: any;
  @Input() label: string = '';
  @Input() isRoot: boolean = false;

  expanded: { [key: string]: boolean } = {};

  isObject(val: any): boolean {
    return val !== null && typeof val === 'object';
  }

  isArray(val: any): boolean {
    return Array.isArray(val);
  }

  isComplex(val: any): boolean {
    return this.isObject(val) || this.isArray(val);
  }

  getSimpleKeys(obj: any): string[] {
    if (!this.isObject(obj)) return [];
    return Object.keys(obj).filter(k => !this.isComplex(obj[k]));
  }

  getComplexKeys(obj: any): string[] {
    if (!this.isObject(obj)) return [];
    return Object.keys(obj).filter(k => this.isComplex(obj[k]) && k !== '@attributes');
  }

  getAllSimpleKeys(obj: any): string[] {
    if (!this.isObject(obj)) return [];
    let keys = this.getSimpleKeys(obj).filter(k => k !== '@attributes');
    if (obj['@attributes']) {
      keys = [...Object.keys(obj['@attributes']), ...keys];
    }
    return keys;
  }

  getSimpleValue(obj: any, key: string): any {
    if (obj['@attributes'] && obj['@attributes'][key] !== undefined) {
      return obj['@attributes'][key];
    }
    return obj[key];
  }

  hasSimpleKeys(obj: any): boolean {
    return this.getSimpleKeys(obj).filter(k => k !== '@attributes').length > 0;
  }

  getArrayColumns(arr: any[]): string[] {
    if (arr.length === 0) return [];
    const keys = new Set<string>();
    arr.forEach(item => {
      if (this.isObject(item)) {
        Object.keys(item).forEach(k => keys.add(k));
      }
    });
    // Prioritize simple keys for columns
    return Array.from(keys);
  }

  toggle(key: string) {
    this.expanded[key] = !this.expanded[key];
  }
}
