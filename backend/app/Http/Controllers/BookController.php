<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBookRequest;
use App\Http\Requests\UpdateBookRequest;
use App\Models\Book;
use App\Services\BookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookController extends Controller
{
    public function __construct(private BookService $service) {}

    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Book::class);
        $perPage  = min((int) $request->get('per_page', 15), 100);
        $filters  = $request->only(['category_id', 'search']);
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

    public function show(Book $book): JsonResponse
    {
        $this->authorize('view', Book::class);
        return response()->json(['data' => $book->load('category')]);
    }

    public function store(StoreBookRequest $request): JsonResponse
    {
        $this->authorize('create', Book::class);
        return response()->json(['data' => $this->service->create($request->validated())], 201);
    }

    public function update(UpdateBookRequest $request, Book $book): JsonResponse
    {
        $this->authorize('update', Book::class);
        return response()->json(['data' => $this->service->update($book, $request->validated())]);
    }

    public function destroy(Book $book): JsonResponse
    {
        $this->authorize('delete', Book::class);
        $this->service->delete($book);
        return response()->json(null, 204);
    }
}
