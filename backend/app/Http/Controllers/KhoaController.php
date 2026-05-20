<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\Khoa;

class KhoaController extends Controller
{
     public function index()
    {
        $khoa = Khoa::all();
        return response()->json([
            'status' => true,
            'data' => $khoa
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Khoa $khoa)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Khoa $khoa)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Khoa $khoa)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Khoa $khoa)
    {
        //
    }
}
