'use client';
import React, { useState } from 'react';
import MarksEntryPanel from './MarksEntryPanel';
import ResultSummaryPanel from './ResultSummaryPanel';
import AllResultsTable from './AllResultsTable';
import { MarksEntry } from '@/lib/mockData';

interface ResultData {
  studentId: string;
  studentName: string;
  total: number;
  maxTotal: number;
  percentage: number;
  grade: string;
  passed: boolean;
  entries: MarksEntry[];
}

export default function MarksResultsClient() {
  const [latestResult, setLatestResult] = useState<ResultData | null>(null);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-2 gap-5">
        <MarksEntryPanel onResultComputed={setLatestResult} />
        <ResultSummaryPanel result={latestResult} />
      </div>
      <AllResultsTable />
    </div>
  );
}