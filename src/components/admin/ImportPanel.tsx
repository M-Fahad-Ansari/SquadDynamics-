import { ChangeEvent, useRef, useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { AlertTriangle, FileSpreadsheet, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { bulkImportUsers, ImportRow, ImportSummary } from '@/data/fakeDb';
import { useAppDispatch } from '@/store/hooks';
import { dataChanged } from '@/store/orgSlice';

const TEMPLATE_HEADERS = ['name', 'email', 'role', 'technology', 'staffId', 'resource', 'location'];

/** Sheets and CSVs come in with whatever casing the author felt like — flatten the keys. */
function normaliseKeys(rows: Record<string, unknown>[]): ImportRow[] {
  return rows.map((row) =>
    Object.entries(row).reduce<ImportRow>((acc, [key, value]) => {
      const cleaned = key.trim().toLowerCase().replace(/[\s_-]/g, '');
      const target = TEMPLATE_HEADERS.find((header) => header.toLowerCase() === cleaned);
      if (target) acc[target] = value as string;
      return acc;
    }, {}),
  );
}

export function ImportPanel() {
  const dispatch = useAppDispatch();
  const inputRef = useRef<HTMLInputElement>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const runImport = (rows: Record<string, unknown>[]) => {
    setSummary(bulkImportUsers(normaliseKeys(rows)));
    dispatch(dataChanged());
  };

  const onFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setSummary(null);

    if (file.name.endsWith('.csv')) {
      Papa.parse<Record<string, unknown>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => runImport(result.data),
      });
      return;
    }

    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    runImport(XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet));
  };

  const downloadTemplate = () => {
    const csv = Papa.unparse({
      fields: TEMPLATE_HEADERS,
      data: [['Nadia Qureshi', 'nadiaq@enbd.com', 'ENGINEER', 'Backend', 'ENBD-20001', 'FTE', 'Onsite']],
    });

    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'squad-dynamics-import-template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bulk import</CardTitle>
        <CardDescription>
          Upload a CSV or XLSX. Existing people are matched on email and updated; everyone else is added.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-8 text-center">
          <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">{fileName ?? 'No file selected'}</p>
            <p className="text-xs text-muted-foreground">
              Columns: {TEMPLATE_HEADERS.join(', ')}
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={onFile}
            className="hidden"
          />

          <div className="flex gap-2">
            <Button type="button" onClick={() => inputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Choose file
            </Button>
            <Button type="button" variant="outline" onClick={downloadTemplate}>
              Download template
            </Button>
          </div>
        </div>

        {summary && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-border p-4">
                <p className="text-2xl font-semibold tabular-nums text-brand-green">{summary.added}</p>
                <p className="text-xs text-muted-foreground">Added</p>
              </div>
              <div className="rounded-md border border-border p-4">
                <p className="text-2xl font-semibold tabular-nums text-primary">{summary.updated}</p>
                <p className="text-xs text-muted-foreground">Updated</p>
              </div>
              <div className="rounded-md border border-border p-4">
                <p className="text-2xl font-semibold tabular-nums text-destructive">
                  {summary.errors.length}
                </p>
                <p className="text-xs text-muted-foreground">Skipped</p>
              </div>
            </div>

            {summary.errors.length > 0 && (
              <div className="space-y-1 rounded-md border border-destructive/30 bg-destructive/5 p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  Rows that could not be imported
                </p>
                <ul className="max-h-40 space-y-1 overflow-y-auto scrollbar-thin text-xs text-muted-foreground">
                  {summary.errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
