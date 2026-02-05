declare module 'exceljs' {
  export class Workbook {
    creator: string;
    created: Date;
    modified: Date;
    worksheets: Worksheet[];
    addWorksheet(name: string): Worksheet;
    getWorksheet(idOrName: number | string): Worksheet | undefined;
    xlsx: {
      writeBuffer(): Promise<ArrayBuffer>;
      load(data: ArrayBuffer | Buffer): Promise<void>;
    };
  }

  export interface Worksheet {
    name: string;
    rowCount: number;
    columnCount?: number;
    columns: Column[];
    addRow(data: unknown[] | Record<string, unknown>): Row;
    getRow(rowNumber: number): Row;
    eachRow(callback: (row: Row, rowNumber: number) => void): void;
  }

  export interface Column {
    header: string;
    key: string;
    width: number;
  }

  export interface Row {
    values: any[];
    getCell(col: number | string): Cell;
  }

  export interface Cell {
    value: any;
    font?: {
      bold?: boolean;
      color?: { argb?: string };
    };
    fill?: {
      type?: string;
      pattern?: string;
      fgColor?: { argb?: string };
    };
  }
}
