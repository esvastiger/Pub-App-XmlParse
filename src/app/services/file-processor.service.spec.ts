import { TestBed } from '@angular/core/testing';
import { FileProcessorService } from './file-processor.service';

describe('FileProcessorService', () => {
  let service: FileProcessorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FileProcessorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate XML and JSON files', () => {
    const xmlFile = new File(['<root></root>'], 'test.xml', { type: 'text/xml' });
    const jsonFile = new File(['{}'], 'test.json', { type: 'application/json' });
    const txtFile = new File(['test'], 'test.txt', { type: 'text/plain' });

    expect((service as any).isValidFile(xmlFile)).toBeTrue();
    expect((service as any).isValidFile(jsonFile)).toBeTrue();
    expect((service as any).isValidFile(txtFile)).toBeFalse();
  });

  it('should sanitize input string', () => {
    const input = 'Hello <script>alert(1)</script> World';
    const sanitized = service.sanitize(input);
    expect(sanitized).toBe('Hello  World');
  });

  it('should convert XML to JSON object', async () => {
    const xml = '<ProcesosEIAC><Cabecera><Version>6.0</Version></Cabecera></ProcesosEIAC>';
    const json = await (service as any).convertXmlToJson(xml);
    expect(json.ProcesosEIAC.Cabecera.Version).toBe('6.0');
  });
});
