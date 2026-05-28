<?php

namespace App\Http\Controllers;

use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(private ReportService $service) {}

    public function dashboard(): JsonResponse
    {
        return response()->json(['data' => $this->service->dashboard()]);
    }

    public function exportLoans(Request $request): StreamedResponse
    {
        $filters  = $request->only(['status', 'user_id', 'from', 'to']);
        $filename = 'movimentacao_' . now()->format('Y-m-d') . '.csv';

        return response()->stream(function () use ($filters) {
            $handle = fopen('php://output', 'w');
            // BOM para Excel reconhecer UTF-8
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Leitor', 'E-mail Leitor', 'Livro', 'Autor', 'Categoria',
                'Data Empréstimo', 'Prazo Devolução', 'Data Devolução',
                'Status', 'Dias Atraso',
            ], ';');

            foreach ($this->service->loansExport($filters) as $row) {
                fputcsv($handle, $row, ';');
            }

            fclose($handle);
        }, 200, [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Cache-Control'       => 'no-cache',
        ]);
    }
}
