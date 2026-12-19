import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../contexts/AuthContext';

export default function Editor() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

useEffect(() => {
  if (!user) { navigate('/'); return; }
  if (isEditMode) {
    fetch(`http://localhost:3000/articles/${id}`)
      .then((res) => res.json())
      .then((data) => { setTitle(data.title); setContent(data.content); });
  }
}, [id, isEditMode, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return alert('タイトルと本文を入力してください');

    const articleData = {
      title,
      content,
      author: user.name,
      createdAt: isEditMode ? undefined : new Date().toISOString().split('T')[0],
    };

    const url = isEditMode ? `http://localhost:3000/articles/${id}` : 'http://localhost:3000/articles';
    const method = isEditMode ? 'PATCH' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(articleData),
    });

    navigate('/');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 h-[80vh]"
    >
      {/* 上部バー：戻るリンク・見出し・投稿ボタン */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* <Link to="/" className="text-sm text-gray-600 hover:underline">
            ← 一覧へ戻る
          </Link> */}
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditMode ? '記事の編集' : '新規記事作成'}
          </h1>
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-bold" >
          {isEditMode ? '更新する' : '投稿する'}
        </button>
      </div>

      {/* //▼ タイトル入力欄 */}
      <input
        type="text"
        placeholder="記事のタイトルを入力してください"
        className="w-full px-4 py-3 text-xl bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 font-bold"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

     {/* // ▼エディタとプレビューを左右に分割 */}
      <div className="flex flex-1 gap-6 min-h-0">
        {/* // ▼ 本文入力欄 */}
        <textarea
          placeholder="マークダウンで本文を記述..."
          className="flex-1 p-4 border rounded-lg bg-white overflow-y-auto prose max-w-none [&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-900"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="flex-1 p-4 border rounded-lg bg-white overflow-y-auto prose max-w-none [&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-900">
          {content ? (
            <ReactMarkdown>{content}</ReactMarkdown>
          ) : (
            <p className="text-gray-400">プレビュー領域</p>
          )}
        </div>
      </div>
    </form>
  );
}
