import api from '@/lib/api';
import Link from 'next/link';

async function getPosts() {
  try {
    const { data } = await api.get('/blog');
    return data;
  } catch {
    return [];
  }
}

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Skin Health Blog</h1>
      <p className="text-gray-500 mb-8">Education, tips and updates from Dr. Aisha</p>

      {posts.length === 0 ? (
        <p className="text-gray-400 text-center py-10">No posts yet. Check back soon!</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {posts.map((post: any) => (
            <Link key={post._id} href={`/blog/${post.slug}`}
              className="bg-white rounded-xl shadow border border-gray-100 overflow-hidden hover:shadow-md transition">
              {post.coverImage && (
                <img src={post.coverImage} alt={post.title} className="w-full h-40 object-cover" />
              )}
              <div className="p-5">
                <div className="flex gap-2 mb-2 flex-wrap">
                  {post.tags?.map((tag: string) => (
                    <span key={tag} className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
                <h2 className="font-bold text-gray-800 mb-1">{post.title}</h2>
                <p className="text-sm text-gray-500 line-clamp-2">{post.excerpt}</p>
                <p className="text-xs text-gray-400 mt-3">{new Date(post.createdAt).toLocaleDateString()}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
