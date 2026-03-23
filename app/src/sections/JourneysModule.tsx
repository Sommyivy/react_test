import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  MoreVertical,
  Play,
  Pause,
  Edit,
  Trash2,
  Copy,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Route,
  Target,
  Users,
  TrendingUp,
  Filter,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import type { Journey, JourneyStage, JourneyStatus } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const stages: JourneyStage[] = ['ACQUIRE', 'ACTIVATE', 'ENGAGE', 'GROW', 'RETAIN', 'WIN_BACK', 'ADVOCATE'];

const priorities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const statusConfig: Record<JourneyStatus, { label: string; className: string; icon: any }> = {
  draft: { label: 'Draft', className: 'bg-slate-100 text-slate-700', icon: Clock },
  pending_approval: { label: 'Pending Approval', className: 'bg-yellow-100 text-yellow-700', icon: AlertCircle },
  approved: { label: 'Approved', className: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  scheduled: { label: 'Scheduled', className: 'bg-purple-100 text-purple-700', icon: Clock },
  running: { label: 'Running', className: 'bg-green-100 text-green-700', icon: Play },
  paused: { label: 'Paused', className: 'bg-orange-100 text-orange-700', icon: Pause },
  completed: { label: 'Completed', className: 'bg-gray-100 text-gray-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700', icon: XCircle },
};

export function JourneysModule() {
  const { journeys, rules, templates, addJourney, updateJourney, deleteJourney, submitForApproval } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<JourneyStatus | 'all'>('all');
  const [stageFilter, setStageFilter] = useState<JourneyStage | 'all'>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingJourney, setEditingJourney] = useState<Journey | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    stage: 'ACQUIRE' as JourneyStage,
    priority: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    entryRuleId: '',
    exitRuleId: '',
    templateId: '',
    estimatedReach: 1000,
    controlGroupEnabled: false,
    controlGroupPercentage: 10,
    tags: '',
  });

  const filteredJourneys = journeys.filter((journey) => {
    const matchesSearch = journey.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         journey.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || journey.status === statusFilter;
    const matchesStage = stageFilter === 'all' || journey.stage === stageFilter;
    return matchesSearch && matchesStatus && matchesStage;
  });

  const handleCreateJourney = () => {
    const newJourney = {
      name: formData.name,
      description: formData.description,
      stage: formData.stage,
      status: 'draft' as JourneyStatus,
      priority: formData.priority,
      createdBy: 'u1',
      entryRuleId: formData.entryRuleId || undefined,
      exitRuleId: formData.exitRuleId || undefined,
      templateId: formData.templateId || undefined,
      controlGroup: formData.controlGroupEnabled ? {
        enabled: true,
        percentage: formData.controlGroupPercentage,
        description: `${formData.controlGroupPercentage}% control group`,
      } : undefined,
      approvalStatus: 'pending_dev' as const,
      approvalHistory: [],
      estimatedReach: formData.estimatedReach,
      actualReach: 0,
      conversionRate: 0,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    addJourney(newJourney);
    toast.success('Journey created successfully');
    setIsCreateDialogOpen(false);
    resetForm();
  };

  const handleUpdateJourney = () => {
    if (!editingJourney) return;

    updateJourney(editingJourney.id, {
      name: formData.name,
      description: formData.description,
      stage: formData.stage,
      priority: formData.priority,
      entryRuleId: formData.entryRuleId || undefined,
      exitRuleId: formData.exitRuleId || undefined,
      templateId: formData.templateId || undefined,
      estimatedReach: formData.estimatedReach,
      controlGroup: formData.controlGroupEnabled ? {
        enabled: true,
        percentage: formData.controlGroupPercentage,
        description: `${formData.controlGroupPercentage}% control group`,
      } : undefined,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    });
    toast.success('Journey updated successfully');
    setEditingJourney(null);
    resetForm();
  };

  const handleDeleteJourney = (id: string) => {
    if (confirm('Are you sure you want to delete this journey?')) {
      deleteJourney(id);
      toast.success('Journey deleted successfully');
    }
  };

  const handleDuplicateJourney = (journey: Journey) => {
    const duplicated = {
      ...journey,
      name: `${journey.name} (Copy)`,
      status: 'draft' as JourneyStatus,
      approvalStatus: 'pending_dev' as const,
      approvalHistory: [],
      actualReach: 0,
      conversionRate: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addJourney(duplicated);
    toast.success('Journey duplicated successfully');
  };

  const handleSubmitForApproval = (id: string) => {
    submitForApproval(id);
    toast.success('Journey submitted for approval');
  };

  const openEditDialog = (journey: Journey) => {
    setEditingJourney(journey);
    setFormData({
      name: journey.name,
      description: journey.description,
      stage: journey.stage,
      priority: journey.priority,
      entryRuleId: journey.entryRuleId || '',
      exitRuleId: journey.exitRuleId || '',
      templateId: journey.templateId || '',
      estimatedReach: journey.estimatedReach,
      controlGroupEnabled: journey.controlGroup?.enabled || false,
      controlGroupPercentage: journey.controlGroup?.percentage || 10,
      tags: journey.tags.join(', '),
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      stage: 'ACQUIRE',
      priority: 'medium',
      entryRuleId: '',
      exitRuleId: '',
      templateId: '',
      estimatedReach: 1000,
      controlGroupEnabled: false,
      controlGroupPercentage: 10,
      tags: '',
    });
  };

  const renderJourneyCard = (journey: Journey) => {
    const status = statusConfig[journey.status];
    const StatusIcon = status.icon;

    return (
      <Card key={journey.id} className="card-hover">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={cn('p-2 rounded-lg', `stage-${journey.stage.toLowerCase()}`)}>
                <Route className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{journey.name}</h3>
                <p className="text-xs text-muted-foreground">{journey.id}</p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openEditDialog(journey)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDuplicateJourney(journey)}>
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                {journey.status === 'draft' && (
                  <DropdownMenuItem onClick={() => handleSubmitForApproval(journey.id)}>
                    <Send className="w-4 h-4 mr-2" />
                    Submit for Approval
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem 
                  onClick={() => handleDeleteJourney(journey.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {journey.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="outline" className={cn('text-xs', status.className)}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </Badge>
            <Badge variant="outline" className={cn('text-xs', `stage-${journey.stage.toLowerCase()}`)}>
              {journey.stage}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {journey.priority}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <Users className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-lg font-semibold">
                {journey.actualReach > 0 ? journey.actualReach.toLocaleString() : journey.estimatedReach.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Reach</p>
            </div>
            <div className="text-center">
              <TrendingUp className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-lg font-semibold">
                {journey.conversionRate > 0 ? `${journey.conversionRate}%` : '-'}
              </p>
              <p className="text-xs text-muted-foreground">Conversion</p>
            </div>
            <div className="text-center">
              <Target className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
              <p className="text-lg font-semibold">
                {journey.controlGroup?.enabled ? `${journey.controlGroup.percentage}%` : '-'}
              </p>
              <p className="text-xs text-muted-foreground">Control</p>
            </div>
          </div>

          {journey.approvalStatus !== 'approved' && journey.approvalHistory.length > 0 && (
            <div className="border-t pt-3">
              <p className="text-xs text-muted-foreground mb-2">Approval Status</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center">
                  {['pending_dev', 'pending_comms', 'pending_compliance', 'approved'].map((step, idx) => {
                    const isActive = journey.approvalStatus === step || 
                      (step === 'pending_dev' && journey.approvalStatus !== 'approved') ||
                      (step === 'pending_comms' && (journey.approvalStatus === 'pending_compliance' || journey.approvalStatus === 'approved')) ||
                      (step === 'pending_compliance' && journey.approvalStatus === 'approved');
                    return (
                      <div key={step} className="flex items-center">
                        <div className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium',
                          isActive ? 'bg-[#062A78] text-white' : 'bg-slate-200 text-slate-500'
                        )}>
                          {idx + 1}
                        </div>
                        {idx < 3 && <ChevronRight className="w-3 h-3 mx-1 text-slate-300" />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="text-xs text-muted-foreground mt-3">
            Created {format(new Date(journey.createdAt), 'MMM d, yyyy')}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Journeys</h2>
          <p className="text-muted-foreground">Manage customer lifecycle journeys</p>
        </div>
        <Button onClick={() => { setEditingJourney(null); resetForm(); setIsCreateDialogOpen(true); }} className="bg-[#062A78] hover:bg-[#062A78]/90">
          <Plus className="w-4 h-4 mr-2" />
          Create Journey
        </Button>
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={(open) => { if (!open) { setIsCreateDialogOpen(false); resetForm(); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle>Create New Journey</DialogTitle>
              <DialogDescription>
                Create a new customer journey for your lifecycle campaign.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Journey Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., New Account Onboarding"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the purpose of this journey..."
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stage">Lifecycle Stage *</Label>
                  <Select
                    value={formData.stage}
                    onValueChange={(v) => setFormData({ ...formData, stage: v as JourneyStage })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(v) => setFormData({ ...formData, priority: v as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorities.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="entryRule">Entry Rule</Label>
                  <Select
                    value={formData.entryRuleId}
                    onValueChange={(v) => setFormData({ ...formData, entryRuleId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select entry rule" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {rules.filter(r => r.type === 'entry').map((rule) => (
                        <SelectItem key={rule.id} value={rule.id}>
                          {rule.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template">Email Template</Label>
                  <Select
                    value={formData.templateId}
                    onValueChange={(v) => setFormData({ ...formData, templateId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedReach">Estimated Reach</Label>
                <Input
                  id="estimatedReach"
                  type="number"
                  value={formData.estimatedReach}
                  onChange={(e) => setFormData({ ...formData, estimatedReach: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="e.g., onboarding, welcome, new-customers"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateJourney}
                className="bg-[#062A78] hover:bg-[#062A78]/90"
                disabled={!formData.name}
              >
                Create Journey
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search journeys..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.entries(statusConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={stageFilter} onValueChange={(v) => setStageFilter(v as any)}>
                <SelectTrigger className="w-[150px]">
                  <Route className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Stage" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stages</SelectItem>
                  {stages.map((stage) => (
                    <SelectItem key={stage} value={stage}>
                      {stage}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Journey Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredJourneys.map(renderJourneyCard)}
      </div>

      {filteredJourneys.length === 0 && (
        <Card className="p-12 text-center">
          <Route className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No journeys found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery || statusFilter !== 'all' || stageFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Create your first journey to get started'}
          </p>
          {!searchQuery && statusFilter === 'all' && stageFilter === 'all' && (
            <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-[#062A78]">
              <Plus className="w-4 h-4 mr-2" />
              Create Journey
            </Button>
          )}
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingJourney} onOpenChange={(open) => { if (!open) setEditingJourney(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle>Edit Journey</DialogTitle>
            <DialogDescription>
              Update journey details and configuration.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Journey Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-stage">Lifecycle Stage *</Label>
                <Select
                  value={formData.stage}
                  onValueChange={(v) => setFormData({ ...formData, stage: v as JourneyStage })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {stages.map((stage) => (
                      <SelectItem key={stage} value={stage}>
                        {stage}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(v) => setFormData({ ...formData, priority: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-tags">Tags (comma separated)</Label>
              <Input
                id="edit-tags"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingJourney(null)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateJourney}
              className="bg-[#062A78] hover:bg-[#062A78]/90"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
