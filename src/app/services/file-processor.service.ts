import { Injectable } from '@angular/core';
import * as xml2js from 'xml2js';

export interface ProcessedData {
  fileName: string;
  fileSize: number;
  jsonData: any;
  base64Data: string;
  fileType: 'xml' | 'json';
}

@Injectable({
  providedIn: 'root'
})
export class FileProcessorService {

  constructor() { }

  async processFile(file: File): Promise<ProcessedData> {
    if (!this.isValidFile(file)) {
      throw new Error('Tipo de fichero no permitido. Solo se aceptan XML o JSON.');
    }

    const content = await this.readFileAsText(file);
    const base64Data = await this.readFileAsBase64(file);
    let jsonData: any;

    if (file.name.toLowerCase().endsWith('.xml')) {
      jsonData = await this.convertXmlToJson(content);
    } else {
      jsonData = JSON.parse(content);
    }

    return {
      fileName: file.name,
      fileSize: file.size,
      jsonData,
      base64Data,
      fileType: file.name.toLowerCase().endsWith('.xml') ? 'xml' : 'json'
    };
  }

  private isValidFile(file: File): boolean {
    const allowedExtensions = ['.xml', '.json'];
    const allowedMimeTypes = ['text/xml', 'application/xml', 'application/json'];
    
    const fileName = file.name.toLowerCase();
    const extensionValid = allowedExtensions.some(ext => fileName.endsWith(ext));
    const mimeValid = allowedMimeTypes.includes(file.type);

    return extensionValid || mimeValid;
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Error al leer el fichero.'));
      reader.readAsText(file);
    });
  }

  private readFileAsBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove the data:application/xml;base64, part if needed, 
        // but typically users want the full data URL or just the base64 part.
        // Let's provide just the base64 part for cleaner display.
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = () => reject(new Error('Error al convertir a Base64.'));
      reader.readAsDataURL(file);
    });
  }

  private convertXmlToJson(xml: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const parser = new xml2js.Parser({ 
        explicitArray: false, 
        mergeAttrs: true,
        attrkey: '@attributes'
      });
      parser.parseString(xml, (err, result) => {
        if (err) {
          reject(new Error('Error al parsear XML: ' + err.message));
        } else {
          resolve(result);
        }
      });
    });
  }

  // Basic sanitization for display (Angular's interpolation handles this mostly)
  sanitize(input: any): any {
    if (typeof input === 'string') {
      return input.replace(/<script.*?>.*?<\/script>/gi, '');
    }
    return input;
  }
}
