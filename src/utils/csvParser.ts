import Papa from 'papaparse';

export interface Contact {
  name: string;
  phone: string;
  [key: string]: string;
}

export const parseCSV = (file: File): Promise<Contact[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Record<string, string>[];
        // Basic normalization: try to find 'name' and 'phone' columns case-insensitively
        const contacts: Contact[] = data.map((row) => {
          const keys = Object.keys(row);
          const nameKey = keys.find((k) => k.toLowerCase().includes('name') || k.toLowerCase().includes('nome')) || keys[0];
          const phoneKey = keys.find((k) => k.toLowerCase().includes('phone') || k.toLowerCase().includes('tel') || k.toLowerCase().includes('cel')) || keys[1];

          return {
            name: row[nameKey] || '',
            phone: row[phoneKey] || '',
            ...row,
          };
        });
        resolve(contacts);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};
