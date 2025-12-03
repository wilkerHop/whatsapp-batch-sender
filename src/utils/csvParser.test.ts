import { describe, expect, it } from 'vitest';
import { parseCSV } from './csvParser';

describe('parseCSV', () => {
  it('should parse a valid CSV with name and phone columns', async () => {
    const csvContent = 'name,phone\nJohn Doe,1234567890\nJane Doe,0987654321';
    const file = new File([csvContent], 'test.csv', { type: 'text/csv' });

    const result = await parseCSV(file);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ name: 'John Doe', phone: '1234567890', name: 'John Doe', phone: '1234567890' });
    expect(result[1]).toEqual({ name: 'Jane Doe', phone: '0987654321', name: 'Jane Doe', phone: '0987654321' });
  });

  it('should handle different column names case-insensitively', async () => {
    const csvContent = 'NOME COMPLETO,TELEFONE CELULAR\nAlice,111\nBob,222';
    const file = new File([csvContent], 'test.csv', { type: 'text/csv' });

    const result = await parseCSV(file);
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe('Alice');
    expect(result[0].phone).toBe('111');
  });

  it('should fallback to first and second columns if no matching headers found', async () => {
    const csvContent = 'col1,col2\nVal1,Val2';
    const file = new File([csvContent], 'test.csv', { type: 'text/csv' });

    const result = await parseCSV(file);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Val1');
    expect(result[0].phone).toBe('Val2');
  });

  it('should handle empty files', async () => {
    const file = new File([''], 'empty.csv', { type: 'text/csv' });
    const result = await parseCSV(file);
    expect(result).toHaveLength(0);
  });
});
