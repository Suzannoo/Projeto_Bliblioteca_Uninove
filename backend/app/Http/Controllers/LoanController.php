<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLoanRequest;
use App\Models\BookLoan;
use App\Services\LoanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoanController extends Controller
{
    public function __construct(private LoanService $service) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', BookLoan::class);
        $perPage  = min((int) $request->get('per_page', 15), 100);
        $filters  = $request->only(['user_id', 'status']);
        $paginator = $this->service->list($filters, $perPage);

        return response()->json([
            'data' => $paginator->items(),
            'meta' => ['pagination' => [
                'page'      => $paginator->currentPage(),
                'per_page'  => $paginator->perPage(),
                'total'     => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ]],
        ]);
    }

    public function show(BookLoan $loan): JsonResponse
    {
        $this->authorize('view', BookLoan::class);
        return response()->json(['data' => $loan->load(['user', 'book.category'])]);
    }

    public function store(StoreLoanRequest $request): JsonResponse
    {
        $this->authorize('create', BookLoan::class);
        return response()->json(['data' => $this->service->create($request->validated())], 201);
    }

    public function return(BookLoan $bookLoan): JsonResponse
    {
        $this->authorize('return', BookLoan::class);
        return response()->json(['data' => $this->service->returnLoan($bookLoan)]);
    }
}
