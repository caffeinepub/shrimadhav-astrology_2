import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Users, Calendar, Video, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { useGetAllWorkshops, useCreateWorkshop, useUpdateWorkshopReplay } from '../../hooks/useQueries';
import { toast } from 'sonner';

export default function AdminWorkshopsPage() {
  const { data: workshops, isLoading } = useGetAllWorkshops();
  const createWorkshop = useCreateWorkshop();
  const updateReplay = useUpdateWorkshopReplay();

  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replayInputs, setReplayInputs] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    price: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.date || !form.time || !form.price) return;

    const dateTimeMs = new Date(`${form.date}T${form.time}`).getTime();
    const dateTimeNs = BigInt(dateTimeMs) * BigInt(1_000_000);
    const id = `workshop-${Date.now()}`;

    try {
      await createWorkshop.mutateAsync({
        id,
        title: form.title,
        description: form.description,
        date: dateTimeNs,
        price: BigInt(Math.round(parseFloat(form.price) || 0)),
      });
      toast.success('Workshop created!');
      setShowForm(false);
      setForm({ title: '', description: '', date: '', time: '', price: '' });
    } catch {
      toast.error('Failed to create workshop.');
    }
  };

  const handleUpdateReplay = async (workshopId: string) => {
    const vimeoId = replayInputs[workshopId]?.trim();
    try {
      await updateReplay.mutateAsync({
        workshopId,
        replayVideoBlobId: vimeoId || null,
      });
      toast.success('Replay updated!');
    } catch {
      toast.error('Failed to update replay.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Workshop Management</h1>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
        >
          <Plus className="w-4 h-4 mr-1" /> New Workshop
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="border border-gold-200 bg-white mb-6">
          <CardContent className="p-5">
            <h3 className="font-heading font-semibold text-charcoal mb-4">Create New Workshop</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label className="font-body text-sm text-charcoal">Title *</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Workshop title"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="font-body text-sm text-charcoal">Description</Label>
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Workshop description"
                    className="mt-1 border-gold-200 font-body"
                  />
                </div>
                <div>
                  <Label className="font-body text-sm text-charcoal">Date *</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div>
                  <Label className="font-body text-sm text-charcoal">Time *</Label>
                  <Input
                    type="time"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div>
                  <Label className="font-body text-sm text-charcoal">Price (₹) *</Label>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="e.g. 1999"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={createWorkshop.isPending}
                  className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                >
                  {createWorkshop.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Creating...
                    </>
                  ) : (
                    'Create Workshop'
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowForm(false)}
                  variant="outline"
                  className="border-gold text-gold hover:bg-gold hover:text-white font-heading rounded-full"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Workshops List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : !workshops || workshops.length === 0 ? (
        <Card className="border border-gold-200 bg-white">
          <CardContent className="p-8 text-center">
            <Calendar className="w-10 h-10 text-gold mx-auto mb-3" />
            <p className="font-body text-warm-gray">No workshops yet. Create your first workshop!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {workshops.map((workshop) => {
            const workshopDate = new Date(Number(workshop.date) / 1_000_000);
            const isExpanded = expandedId === workshop.id;
            const replayVal = replayInputs[workshop.id] ?? workshop.replayVideoBlobId ?? '';

            return (
              <Card key={workshop.id} className="border border-gold-200 bg-white">
                <div
                  className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-gold-50 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : workshop.id)}
                >
                  <div className="flex items-center gap-3">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-gold" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gold" />
                    )}
                    <div>
                      <h3 className="font-heading font-semibold text-charcoal">{workshop.title}</h3>
                      <p className="font-body text-xs text-warm-gray">
                        {workshopDate.toLocaleDateString('en-IN', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        · ₹{Number(workshop.price).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-xs text-warm-gray font-body">
                      <Users className="w-3.5 h-3.5 text-gold" />
                      {workshop.registeredUsers.length} registered
                    </div>
                    {workshop.replayVideoBlobId && (
                      <Badge className="bg-gold-100 text-gold-700 border-0 text-xs">
                        <Video className="w-3 h-3 mr-1" /> Replay
                      </Badge>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gold-100 p-5 space-y-5">
                    {/* Description */}
                    {workshop.description && (
                      <p className="font-body text-sm text-warm-gray">{workshop.description}</p>
                    )}

                    {/* Registered Users */}
                    <div>
                      <h4 className="font-heading font-semibold text-sm text-charcoal mb-2">
                        Registered Users ({workshop.registeredUsers.length})
                      </h4>
                      {workshop.registeredUsers.length === 0 ? (
                        <p className="font-body text-xs text-warm-gray">No registrations yet.</p>
                      ) : (
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {workshop.registeredUsers.map((userId) => (
                            <p key={userId} className="font-body text-xs text-charcoal bg-gold-50 rounded px-2 py-1 truncate">
                              {userId}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Replay Upload */}
                    <div>
                      <h4 className="font-heading font-semibold text-sm text-charcoal mb-2">
                        Replay Video (Vimeo ID)
                      </h4>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter Vimeo Video ID for replay"
                          value={replayVal}
                          onChange={(e) =>
                            setReplayInputs((prev) => ({ ...prev, [workshop.id]: e.target.value }))
                          }
                          className="border-gold-200 font-body text-sm"
                        />
                        <Button
                          onClick={() => handleUpdateReplay(workshop.id)}
                          disabled={updateReplay.isPending}
                          className="bg-gold hover:bg-gold-dark text-white font-heading font-semibold rounded-full text-sm flex-shrink-0"
                        >
                          {updateReplay.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            'Save'
                          )}
                        </Button>
                      </div>
                      {workshop.replayVideoBlobId && (
                        <p className="font-body text-xs text-green-600 mt-1">
                          ✓ Replay available: {workshop.replayVideoBlobId}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
