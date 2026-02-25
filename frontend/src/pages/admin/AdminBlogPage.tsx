import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit2, Trash2, Globe, EyeOff, Loader2, BookOpen } from 'lucide-react';
import {
  useGetBlogPosts,
  useCreateBlogPost,
  useUpdateBlogPost,
  useDeleteBlogPost,
} from '../../hooks/useQueries';
import { BlogPost } from '../../backend';
import { toast } from 'sonner';

interface BlogFormData {
  title: string;
  slug: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
}

const emptyForm: BlogFormData = {
  title: '',
  slug: '',
  content: '',
  metaTitle: '',
  metaDescription: '',
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export default function AdminBlogPage() {
  const { data: posts, isLoading } = useGetBlogPosts();
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const deletePost = useDeleteBlogPost();

  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<BlogFormData>(emptyForm);

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: prev.slug || slugify(title),
      metaTitle: prev.metaTitle || title,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `post-${Date.now()}`;
    try {
      await createPost.mutateAsync({
        id,
        title: form.title,
        slug: form.slug,
        content: form.content,
        metaTitle: form.metaTitle,
        metaDescription: form.metaDescription,
        publishedAt: null,
      });
      toast.success('Blog post created as draft!');
      setMode('list');
      setForm(emptyForm);
    } catch {
      toast.error('Failed to create blog post.');
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    try {
      await updatePost.mutateAsync({
        id: editingPost.id,
        title: form.title,
        slug: form.slug,
        content: form.content,
        metaTitle: form.metaTitle,
        metaDescription: form.metaDescription,
        publishedAt: editingPost.publishedAt ?? null,
      });
      toast.success('Blog post updated!');
      setMode('list');
      setEditingPost(null);
      setForm(emptyForm);
    } catch {
      toast.error('Failed to update blog post.');
    }
  };

  const handleTogglePublish = async (post: BlogPost) => {
    const nowNs = BigInt(Date.now()) * BigInt(1_000_000);
    try {
      await updatePost.mutateAsync({
        id: post.id,
        title: post.title,
        slug: post.slug,
        content: post.content,
        metaTitle: post.metaTitle,
        metaDescription: post.metaDescription,
        publishedAt: post.publishedAt ? null : nowNs,
      });
      toast.success(post.publishedAt ? 'Post unpublished.' : 'Post published!');
    } catch {
      toast.error('Failed to update post.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await deletePost.mutateAsync(id);
      toast.success('Post deleted.');
    } catch {
      toast.error('Failed to delete post.');
    }
  };

  const startEdit = (post: BlogPost) => {
    setEditingPost(post);
    setForm({
      title: post.title,
      slug: post.slug,
      content: post.content,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
    });
    setMode('edit');
  };

  const handleCancel = () => {
    setMode('list');
    setEditingPost(null);
    setForm(emptyForm);
  };

  const isSubmitting = createPost.isPending || updatePost.isPending;

  if (mode === 'create' || mode === 'edit') {
    return (
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Button
            onClick={handleCancel}
            variant="ghost"
            className="text-warm-gray hover:text-charcoal font-heading"
          >
            ← Back
          </Button>
          <h1 className="font-heading font-bold text-2xl text-charcoal">
            {mode === 'create' ? 'Create Blog Post' : 'Edit Blog Post'}
          </h1>
        </div>

        <Card className="border border-gold-200 bg-white">
          <CardContent className="p-6">
            <form onSubmit={mode === 'create' ? handleCreate : handleUpdate} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label className="font-body text-sm text-charcoal">Title *</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Post title"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div>
                  <Label className="font-body text-sm text-charcoal">Slug *</Label>
                  <Input
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="url-friendly-slug"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div>
                  <Label className="font-body text-sm text-charcoal">Meta Title</Label>
                  <Input
                    value={form.metaTitle}
                    onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                    placeholder="SEO title"
                    className="mt-1 border-gold-200 font-body"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="font-body text-sm text-charcoal">Meta Description</Label>
                  <Input
                    value={form.metaDescription}
                    onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                    placeholder="SEO description (150-160 chars)"
                    className="mt-1 border-gold-200 font-body"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="font-body text-sm text-charcoal">Content *</Label>
                  <Textarea
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    placeholder="Write your blog post content here..."
                    className="mt-1 border-gold-200 font-body min-h-[300px]"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Saving...
                    </>
                  ) : mode === 'create' ? (
                    'Save as Draft'
                  ) : (
                    'Update Post'
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={handleCancel}
                  variant="outline"
                  className="border-gold text-gold hover:bg-gold hover:text-white font-heading rounded-full"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Blog Management</h1>
        <Button
          onClick={() => setMode('create')}
          className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
        >
          <Plus className="w-4 h-4 mr-1" /> New Post
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : !posts || posts.length === 0 ? (
        <Card className="border border-gold-200 bg-white">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-10 h-10 text-gold mx-auto mb-3" />
            <p className="font-body text-warm-gray">No blog posts yet. Create your first post!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <Card key={post.id} className="border border-gold-200 bg-white hover:shadow-card transition-all duration-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-heading font-semibold text-charcoal text-sm">{post.title}</h3>
                      <Badge
                        className={`text-xs border-0 flex-shrink-0 ${
                          post.publishedAt
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gold-100 text-gold-700'
                        }`}
                      >
                        {post.publishedAt ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    <p className="font-body text-xs text-warm-gray">
                      /{post.slug}
                      {post.publishedAt && (
                        <span className="ml-2">
                          · Published{' '}
                          {new Date(Number(post.publishedAt) / 1_000_000).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleTogglePublish(post)}
                      className={`text-xs font-heading rounded-full ${
                        post.publishedAt
                          ? 'text-warm-gray hover:text-charcoal hover:bg-gold-50'
                          : 'text-green-600 hover:text-green-700 hover:bg-green-50'
                      }`}
                    >
                      {post.publishedAt ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 mr-1" /> Unpublish
                        </>
                      ) : (
                        <>
                          <Globe className="w-3.5 h-3.5 mr-1" /> Publish
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => startEdit(post)}
                      className="text-gold hover:text-gold-dark hover:bg-gold-50 text-xs font-heading"
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(post.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 text-xs font-heading"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
