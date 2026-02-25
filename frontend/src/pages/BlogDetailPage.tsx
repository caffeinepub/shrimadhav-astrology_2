import { useParams, Link } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, Calendar } from 'lucide-react';
import { useGetBlogPostBySlug } from '../hooks/useQueries';

export default function BlogDetailPage() {
  const { slug } = useParams({ from: '/blog/$slug' });
  const { data: post, isLoading } = useGetBlogPostBySlug(slug);

  // Update document head for SEO
  useEffect(() => {
    if (post) {
      document.title = post.metaTitle || post.title;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', post.metaDescription);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = post.metaDescription;
        document.head.appendChild(meta);
      }
    }
    return () => {
      document.title = 'SHRIMADHAV ASTROLOGY';
    };
  }, [post]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h2 className="font-heading font-bold text-2xl text-charcoal mb-2">Post Not Found</h2>
        <p className="font-body text-warm-gray mb-4">The blog post you're looking for doesn't exist.</p>
        <Button asChild className="bg-saffron text-white rounded-full">
          <Link to="/blog">Back to Blog</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen">
      <div className="bg-white border-b border-gold-200 py-8 px-4">
        <div className="max-w-3xl mx-auto">
          <Link to="/blog" className="flex items-center gap-1 text-sm text-warm-gray hover:text-gold font-body mb-4 transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Blog
          </Link>
          <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
            Astrology Insights
          </Badge>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-charcoal mb-3">{post.title}</h1>
          {post.publishedAt && (
            <div className="flex items-center gap-1 text-sm text-warm-gray font-body">
              <Calendar className="w-4 h-4" />
              {new Date(Number(post.publishedAt) / 1_000_000).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <article className="prose prose-lg max-w-none font-body text-charcoal leading-relaxed">
          {post.content.split('\n').map((paragraph, i) => (
            paragraph.trim() ? <p key={i} className="mb-4 text-warm-gray">{paragraph}</p> : null
          ))}
        </article>
      </div>
    </div>
  );
}
