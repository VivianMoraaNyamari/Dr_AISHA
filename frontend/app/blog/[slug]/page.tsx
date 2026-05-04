import api from '@/lib/api';
import { notFound } from 'next/navigation';

async function getPost(slug: string) {
  try {
    const { data } = await api.get(`/blog/${slug}`);
    return data;
  } catch {
    return null;
  }
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  return (
    <article className="max-w-3xl mx-auto py-10 px-4">
      {post.coverImage && (
        <img src={post.coverImage} alt={post.title} className="w-full h-64 object-cover rounded-xl mb-6" />
      )}
      <div className="flex gap-2 mb-3 flex-wrap">
        {post.tags?.map((tag: string) => (
          <span key={tag} className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded-full">{tag}</span>
        ))}
      </div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">{post.title}</h1>
      <p className="text-sm text-gray-400 mb-8">
        By {post.author?.name} · {new Date(post.createdAt).toLocaleDateString()}
      </p>
      <div className="prose prose-teal max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
        {post.content}
      </div>
    </article>
  );
}
