import { Link } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Calendar } from 'lucide-react';
import { useGetBlogPosts } from '../hooks/useQueries';

export default function BlogListingPage() {
  const { data: posts, isLoading } = useGetBlogPosts();

  const publishedPosts = posts?.filter((p) => p.publishedAt != null) ?? [];

  return (
    <div className="bg-ivory min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gold-200 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
            Cosmic Wisdom
          </Badge>
          <h1 className="font-heading font-bold text-4xl text-charcoal mb-3">
            Astrology <span className="text-gold">Blog</span>
          </h1>
          <p className="font-body text-warm-gray max-w-xl mx-auto">
            Insights, guidance, and wisdom from the world of Vedic astrology.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : publishedPosts.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gold mx-auto mb-4" />
            <h3 className="font-heading font-semibold text-xl text-charcoal mb-2">Blog Coming Soon</h3>
            <p className="font-body text-warm-gray">Articles and insights are being prepared. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedPosts.map((post) => (
              <Link
                key={post.id}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group"
              >
                <Card className="border border-gold-200 hover:border-gold hover:shadow-card-hover transition-all duration-300 bg-white h-full">
                  <CardContent className="p-5">
                    <div className="w-8 h-8 rounded-lg bg-gold-100 flex items-center justify-center mb-3">
                      <BookOpen className="w-4 h-4 text-gold" />
                    </div>
                    <h3 className="font-heading font-semibold text-charcoal mb-2 leading-tight group-hover:text-gold transition-colors">
                      {post.title}
                    </h3>
                    <p className="font-body text-sm text-warm-gray mb-4 line-clamp-3">
                      {post.content.substring(0, 150)}...
                    </p>
                    {post.publishedAt && (
                      <div className="flex items-center gap-1 text-xs text-warm-gray font-body">
                        <Calendar className="w-3 h-3" />
                        {new Date(Number(post.publishedAt) / 1_000_000).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
