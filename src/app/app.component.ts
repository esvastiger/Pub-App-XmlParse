import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileProcessorService, ProcessedData } from './services/file-processor.service';
import { DynamicTableComponent } from './components/dynamic-table/dynamic-table.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DynamicTableComponent],
  template: `
    <div class="app-container">
      <header class="header">
        <div class="header-content">
          <div class="icon-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="file-icon"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div class="title-box">
            <h1>XML Parser</h1>
            <p>Convierte XML a JSON y tablas dinámicas</p>
          </div>
        </div>
      </header>

      <main class="main">
        <!-- Upload Section -->
        <section class="upload-section card">
          <h3>Cargar archivo XML o JSON</h3>
          <div 
            class="drop-zone" 
            [class.active]="isDragging"
            (dragover)="onDragOver($event)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event)"
            (click)="fileInput.click()"
          >
            <input 
              type="file" 
              #fileInput 
              (change)="onFileSelected($event)" 
              accept=".xml,.json" 
              style="display: none"
            >
            <div class="drop-zone-content" *ngIf="!selectedFile">
              <div class="upload-icon-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/><polyline points="16 16 12 12 8 16"/></svg>
              </div>
              <p class="main-text">Arrastra tu archivo XML o JSON aquí</p>
              <p class="sub-text">o haz clic para seleccionarlo</p>
            </div>

            <div class="selected-file-info" *ngIf="selectedFile">
              <div class="file-card">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="file-icon-small"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                <div class="details">
                  <span class="filename">{{ selectedFile.name }}</span>
                  <span class="filesize">{{ (selectedFile.size / 1024).toFixed(1) }} KB</span>
                </div>
                <button class="remove-btn" (click)="removeFile($event)">×</button>
              </div>
            </div>
          </div>

          <button 
            class="btn-primary" 
            [disabled]="!selectedFile || isProcessing" 
            (click)="processFile()"
          >
            <span *ngIf="!isProcessing">Subir y convertir</span>
            <span *ngIf="isProcessing">Procesando...</span>
          </button>
          <p class="error-msg" *ngIf="error">{{ error }}</p>
        </section>

        <!-- Results Section -->
        <section class="results-section" *ngIf="processedData">
          <div class="tabs-header">
            <button 
              *ngFor="let tab of tabs" 
              class="tab-btn" 
              [class.active]="activeTab === tab"
              (click)="activeTab = tab"
            >
              {{ tab }}
            </button>
          </div>

          <div class="tab-content card">
            <!-- Dynamic Tables Tab -->
            <div *ngIf="activeTab === 'Tablas'" class="view-container animate-fade">
              <div class="view-header">
                <h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="view-icon"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg> Tablas dinámicas</h3>
              </div>
              <div class="content-padding">
                <app-dynamic-table 
                  [data]="processedData.jsonData" 
                  [label]="rootLabel" 
                  [isRoot]="true"
                ></app-dynamic-table>
              </div>
            </div>

            <!-- JSON Tab -->
            <div *ngIf="activeTab === 'JSON'" class="view-container animate-fade">
              <div class="view-header">
                <h3>Resultado JSON</h3>
                <button class="copy-btn" (click)="copyToClipboard(jsonString)">Copiar</button>
              </div>
              <pre class="code-block"><code>{{ jsonString }}</code></pre>
            </div>

            <!-- Base64 Tab -->
            <div *ngIf="activeTab === 'Base64'" class="view-container animate-fade">
              <div class="view-header">
                <h3>Resultado Base64</h3>
                <button class="copy-btn" (click)="copyToClipboard(processedData.base64Data)">Copiar</button>
              </div>
              <div class="base64-stats">
                <span>{{ processedData.base64Data.length }} caracteres</span>
              </div>
              <div class="code-block base64-block">
                <code>{{ processedData.base64Data }}</code>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      background-color: #f4f7f9;
      min-height: 100vh;
      color: #333;
    }
    .app-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .header {
      margin-bottom: 40px;
    }
    .header-content {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    .icon-box {
      background-color: #e8eaf6;
      color: #3f51b5;
      padding: 12px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .file-icon {
      width: 32px;
      height: 32px;
    }
    .title-box h1 {
      margin: 0;
      font-size: 1.8rem;
      font-weight: 700;
      color: #1a237e;
    }
    .title-box p {
      margin: 4px 0 0 0;
      color: #666;
      font-size: 0.95rem;
    }

    .card {
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      padding: 30px;
      margin-bottom: 30px;
      border: 1px solid #edf2f7;
    }

    .upload-section h3 {
      margin-bottom: 20px;
      font-size: 1.1rem;
      color: #2d3748;
    }

    .drop-zone {
      border: 2px dashed #cbd5e0;
      border-radius: 12px;
      padding: 40px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      margin-bottom: 25px;
      background-color: #f8fafc;
    }
    .drop-zone:hover, .drop-zone.active {
      border-color: #7c4dff;
      background-color: #f0f4ff;
    }
    .upload-icon-circle {
      width: 60px;
      height: 60px;
      background: #eef2ff;
      color: #7c4dff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 15px auto;
    }
    .upload-icon-circle svg {
      width: 30px;
      height: 30px;
    }
    .main-text {
      font-weight: 600;
      margin-bottom: 5px;
      color: #2d3748;
    }
    .sub-text {
      color: #718096;
      font-size: 0.9rem;
    }

    .file-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px 15px;
      display: flex;
      align-items: center;
      gap: 12px;
      width: fit-content;
      margin: 0 auto;
      box-shadow: 0 2px 5px rgba(0,0,0,0.03);
    }
    .file-icon-small {
      width: 24px;
      height: 24px;
      color: #7c4dff;
    }
    .details {
      text-align: left;
    }
    .filename {
      display: block;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .filesize {
      display: block;
      font-size: 0.75rem;
      color: #a0aec0;
    }
    .remove-btn {
      background: none;
      color: #a0aec0;
      font-size: 1.5rem;
      padding: 0 5px;
      line-height: 1;
    }
    .remove-btn:hover {
      color: #e53e3e;
    }

    .btn-primary {
      width: 100%;
      padding: 14px;
      font-size: 1rem;
      background-color: #7c4dff;
      color: white;
      box-shadow: 0 4px 12px rgba(124, 77, 255, 0.3);
    }
    .btn-primary:hover:not(:disabled) {
      background-color: #651fff;
      box-shadow: 0 6px 15px rgba(124, 77, 255, 0.4);
    }
    .btn-primary:disabled {
      background-color: #cbd5e0;
      cursor: not-allowed;
      box-shadow: none;
    }

    .error-msg {
      color: #e53e3e;
      margin-top: 15px;
      font-size: 0.9rem;
      text-align: center;
    }

    .tabs-header {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
    }
    .tab-btn {
      padding: 10px 20px;
      background: #e2e8f0;
      color: #4a5568;
      border-radius: 30px;
      font-size: 0.9rem;
    }
    .tab-btn.active {
      background: #2d3748;
      color: white;
    }

    .view-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 15px;
    }
    .view-header h3 {
      margin: 0;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .view-icon {
      width: 20px;
      height: 20px;
      color: #3f51b5;
    }

    .copy-btn {
      background: #edf2f7;
      color: #4a5568;
      padding: 6px 12px;
      font-size: 0.8rem;
    }
    .copy-btn:hover {
      background: #e2e8f0;
    }

    .code-block {
      background: #1e293b;
      color: #e2e8f0;
      padding: 20px;
      border-radius: 8px;
      overflow-x: auto;
      font-family: 'Fira Code', 'Courier New', Courier, monospace;
      font-size: 0.85rem;
      line-height: 1.5;
      margin: 0;
      max-height: 600px;
    }

    .base64-block {
      word-break: break-all;
      white-space: pre-wrap;
    }
    .base64-stats {
      font-size: 0.8rem;
      color: #718096;
      margin-bottom: 10px;
    }

    .animate-fade {
      animation: fadeIn 0.3s ease-in-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class AppComponent {
  selectedFile: File | null = null;
  isDragging = false;
  isProcessing = false;
  processedData: ProcessedData | null = null;
  error: string | null = null;
  
  tabs = ['Tablas', 'JSON', 'Base64'];
  activeTab = 'Tablas';

  constructor(private fileProcessor: FileProcessorService) {}

  get jsonString(): string {
    return JSON.stringify(this.processedData?.jsonData, null, 2);
  }

  get rootLabel(): string {
    if (!this.processedData?.jsonData) return '';
    return Object.keys(this.processedData.jsonData)[0] || 'Raiz';
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.error = null;
      this.processedData = null;
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.selectedFile = file;
      this.error = null;
      this.processedData = null;
    }
  }

  removeFile(event: Event) {
    event.stopPropagation();
    this.selectedFile = null;
    this.processedData = null;
    this.error = null;
  }

  async processFile() {
    if (!this.selectedFile) return;

    this.isProcessing = true;
    this.error = null;

    try {
      this.processedData = await this.fileProcessor.processFile(this.selectedFile);
    } catch (err: any) {
      this.error = err.message || 'Error desconocido al procesar el archivo.';
    } finally {
      this.isProcessing = false;
    }
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copiado al portapapeles');
    });
  }
}
