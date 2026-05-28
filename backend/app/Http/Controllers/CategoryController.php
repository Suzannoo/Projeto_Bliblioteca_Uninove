<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Category;
use App\Services\CategoryService;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function __construct(private CategoryService $service) {}

    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Category::class);
        return response()->json(['data' => $this->service->list()]);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $this->authorize('create', Category::class);
        return response()->json(['data' => $this->service->create($request->validated())], 201);
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        $this->authorize('update', Category::class);
        return response()->json(['data' => $this->service->update($category, $request->validated())]);
    }

    public function destroy(Category $category): JsonResponse
    {
        $this->authorize('delete', Category::class);
        $this->service->delete($category);
        return response()->json(null, 204);
    }
}
