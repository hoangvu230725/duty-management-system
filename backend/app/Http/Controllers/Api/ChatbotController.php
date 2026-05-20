<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;   

class ChatbotController extends Controller
{
    public function chat(Request $request)
    {
        $userMessage = strtolower($request->input('message'));

        //  chatbot chào lại người dùng khi mới nhắn hi / chào
        if (in_array($userMessage, ['hi', 'hello', 'chào', 'xin chào', 'alo', 'chao'])) {
            return response()->json([
                'reply' => '👋 Xin chào! Tôi có thể hỗ trợ gì cho bạn?'
            ]);
        }

        $keywords = [
            'user', 'users', 'hẹn', 'lichhen', 'lịch hẹn', 'lịch trực',
            'phản hồi', 'feedback', 'faq', 'khoa', 'phòng học',
            'thông báo', 'thống kê', 'giảng viên'
        ];

        $isRelated = false;
        foreach ($keywords as $keyword) {
            if (str_contains($userMessage, $keyword)) {
                $isRelated = true;
                break;
            }
        }

        if (!$isRelated) {
            return response()->json([
                'reply' => '❌ Tôi chỉ trả lời các câu hỏi liên quan trong hệ thống nội bộ.'
            ]);
        }

        // kiem tra login câu hỏi cá nhân
        if (
            (str_contains($userMessage, 'của tôi') || str_contains($userMessage, 'cua toi') ||
            str_contains($userMessage, 'tôi có')  || str_contains($userMessage, 'toi co')) 
            && !Auth::check()
        ) {
            return response()->json([
                'reply' => '🔒 Bạn cần đăng nhập để tôi kiểm tra thông tin của bạn.'
            ]);
        }

        // kiểm tra lịch hẹn cá nhân sau khi đã đăng nhập
        if ((str_contains($userMessage, 'lịch hẹn') || str_contains($userMessage, 'lichhen')) && Auth::check()) {
            $userId = Auth::id();
            $lichhen = DB::table('lichhen')->where('MaNguoiDung', $userId)->get();

            if ($lichhen->count() == 0) {
                return response()->json([
                    'reply' => '📅 Bạn hiện không có lịch hẹn nào.'
                ]);
            }

            return response()->json([
                'reply' => '📅 Bạn đang có ' . $lichhen->count() . ' lịch hẹn.'
            ]);
        }

        // Gọi OpenAI cho các câu khác
        try {
            $client = \OpenAI::factory()
                ->withApiKey(env('OPENAI_API_KEY'))
                ->make();

            $response = $client->chat()->create([
                'model' => 'gpt-4o-mini',
                'messages' => [
                    ['role' => 'system', 'content' => 'Bạn là trợ lý nội bộ của hệ thống, chỉ trả lời nội dung nội bộ.'],
                    ['role' => 'user', 'content' => $userMessage],
                ],
            ]);

            return response()->json([
                'reply' => $response->choices[0]->message->content
            ]);

        } catch (\Exception $e) {
            // API bị lỗi
            return response()->json([
                'reply' => '⚙️ Chatbot hiện đang bảo trì, vui lòng thử lại sau.'
            ]);
        }
    }
}
