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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Mail,
  MessageSquare,
  Bell,
  Smartphone,
  Eye,
  Code,
  Type,
  Tag,
  Check,
  X,
} from 'lucide-react';
import type { Template, TemplateType, TemplateVariable } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const templateTypes: { value: TemplateType; label: string; icon: any }[] = [
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'sms', label: 'SMS', icon: MessageSquare },
  { value: 'push', label: 'Push Notification', icon: Bell },
  { value: 'whatsapp', label: 'WhatsApp', icon: Smartphone },
];

const statusConfig = {
  draft: { label: 'Draft', className: 'bg-yellow-100 text-yellow-700' },
  active: { label: 'Active', className: 'bg-green-100 text-green-700' },
  archived: { label: 'Archived', className: 'bg-gray-100 text-gray-700' },
};

const categories = [
  'Onboarding',
  'Transactional',
  'Marketing',
  'Retention',
  'VIP',
  'Security',
  'General',
];

// Sample email template
const sampleEmailTemplate = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .header { background: #062A78; padding: 20px; text-align: center; }
    .content { padding: 30px; max-width: 600px; margin: 0 auto; }
    .cta { background: #F28A1A; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    .footer { background: #f5f5f5; padding: 20px; text-align: center; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <img src="https://accessbankplc.com/logo.png" alt="Access Bank" style="max-width: 200px;">
  </div>
  <div class="content">
    <h1>Hello {{first_name}}!</h1>
    <p>Dear {{first_name}} {{last_name}},</p>
    <p>Your message content goes here...</p>
    <a href="{{cta_url}}" class="cta">Click Here</a>
    <p>Best regards,<br>Access Bank Team</p>
  </div>
  <div class="footer">
    <p>© 2024 Access Bank PLC. All rights reserved.</p>
    <p><a href="{{unsubscribe_url}}">Unsubscribe</a></p>
  </div>
</body>
</html>`;

export function TemplatesModule() {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TemplateType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'active' | 'archived'>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'email' as TemplateType,
    status: 'draft' as 'draft' | 'active' | 'archived',
    subject: '',
    htmlContent: sampleEmailTemplate,
    textContent: '',
    variables: [{ name: 'first_name', type: 'string' as const, required: true }] as TemplateVariable[],
    category: '',
    tags: '',
  });

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || template.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || template.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const handleCreateTemplate = () => {
    const newTemplate = {
      name: formData.name,
      description: formData.description,
      type: formData.type,
      status: formData.status,
      subject: formData.subject,
      htmlContent: formData.htmlContent,
      textContent: formData.textContent,
      variables: formData.variables,
      category: formData.category,
      createdBy: 'u1',
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    };

    addTemplate(newTemplate);
    toast.success('Template created successfully');
    setIsCreateDialogOpen(false);
    resetForm();
  };

  const handleUpdateTemplate = () => {
    if (!editingTemplate) return;

    updateTemplate(editingTemplate.id, {
      name: formData.name,
      description: formData.description,
      type: formData.type,
      status: formData.status,
      subject: formData.subject,
      htmlContent: formData.htmlContent,
      textContent: formData.textContent,
      variables: formData.variables,
      category: formData.category,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
    });
    toast.success('Template updated successfully');
    setEditingTemplate(null);
    resetForm();
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Are you sure you want to delete this template?')) {
      deleteTemplate(id);
      toast.success('Template deleted successfully');
    }
  };

  const handleDuplicateTemplate = (template: Template) => {
    const duplicated = {
      ...template,
      name: `${template.name} (Copy)`,
      status: 'draft' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addTemplate(duplicated);
    toast.success('Template duplicated successfully');
  };

  const addVariable = () => {
    setFormData({
      ...formData,
      variables: [...formData.variables, { name: '', type: 'string', required: true }],
    });
  };

  const updateVariable = (index: number, updates: Partial<TemplateVariable>) => {
    const newVariables = [...formData.variables];
    newVariables[index] = { ...newVariables[index], ...updates };
    setFormData({ ...formData, variables: newVariables });
  };

  const removeVariable = (index: number) => {
    const newVariables = formData.variables.filter((_, i) => i !== index);
    setFormData({ ...formData, variables: newVariables });
  };

  const openEditDialog = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description,
      type: template.type,
      status: template.status,
      subject: template.subject || '',
      htmlContent: template.htmlContent,
      textContent: template.textContent || '',
      variables: template.variables,
      category: template.category || '',
      tags: template.tags.join(', '),
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'email',
      status: 'draft',
      subject: '',
      htmlContent: sampleEmailTemplate,
      textContent: '',
      variables: [{ name: 'first_name', type: 'string', required: true }],
      category: '',
      tags: '',
    });
    setPreviewMode(false);
  };

  const getPreviewContent = () => {
    let content = formData.htmlContent;
    formData.variables.forEach(v => {
      const sampleValue = v.name === 'first_name' ? 'John' :
                         v.name === 'last_name' ? 'Doe' :
                         v.name === 'email' ? 'john.doe@email.com' :
                         v.name === 'cta_url' ? 'https://accessbankplc.com' :
                         v.name === 'unsubscribe_url' ? 'https://accessbankplc.com/unsubscribe' :
                         `[${v.name}]`;
      content = content.replace(new RegExp(`{{${v.name}}}`, 'g'), sampleValue);
    });
    return content;
  };

  const renderTemplateCard = (template: Template) => {
    const status = statusConfig[template.status];
    const typeInfo = templateTypes.find(t => t.value === template.type);
    const TypeIcon = typeInfo?.icon || Mail;

    return (
      <Card key={template.id} className="card-hover">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <TypeIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{template.name}</h3>
                <p className="text-xs text-muted-foreground">{template.id}</p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openEditDialog(template)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDuplicateTemplate(template)}>
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleDeleteTemplate(template.id)}
                  className="text-red-600"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {template.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            <Badge variant="outline" className={cn('text-xs', status.className)}>
              {status.label}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {template.type}
            </Badge>
            {template.category && (
              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">
                {template.category}
              </Badge>
            )}
          </div>

          <div className="space-y-2 mb-4">
            {template.subject && (
              <div className="flex items-center gap-2 text-sm">
                <Type className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground truncate max-w-[200px]">{template.subject}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Tag className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{template.variables.length} variables</span>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Updated {format(new Date(template.updatedAt), 'MMM d, yyyy')}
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
          <h2 className="text-2xl font-bold">Templates</h2>
          <p className="text-muted-foreground">Manage email and message templates</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-[#062A78] hover:bg-[#062A78]/90">
          <Plus className="w-4 h-4 mr-2" />
          Create Template
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as any)}>
                <SelectTrigger className="w-[150px]">
                  <Mail className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {templateTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <SelectTrigger className="w-[150px]">
                  <Check className="w-4 h-4 mr-2" />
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
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map(renderTemplateCard)}
      </div>

      {filteredTemplates.length === 0 && (
        <Card className="p-12 text-center">
          <Mail className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No templates found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery || typeFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Create your first template to get started'}
          </p>
          {!searchQuery && typeFilter === 'all' && statusFilter === 'all' && (
            <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-[#062A78]">
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          )}
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen || !!editingTemplate} onOpenChange={(open) => {
        if (!open) {
          setIsCreateDialogOpen(false);
          setEditingTemplate(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-5xl max-h-[95vh] overflow-hidden bg-white">
          <DialogHeader>
            <DialogTitle>{editingTemplate ? 'Edit Template' : 'Create New Template'}</DialogTitle>
            <DialogDescription>
              Design your message template with variables.
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="basic" className="flex-1">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="variables">Variables</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Template Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Welcome Email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of this template..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Template Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => setFormData({ ...formData, type: v as TemplateType })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {templateTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(v) => setFormData({ ...formData, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">None</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {formData.type === 'email' && (
                <div className="space-y-2">
                  <Label htmlFor="subject">Email Subject</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Welcome to Access Bank!"
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="e.g., welcome, onboarding"
                />
              </div>
            </TabsContent>

            <TabsContent value="content" className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <Label>HTML Content</Label>
                <div className="flex gap-2">
                  <Button
                    variant={previewMode ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => setPreviewMode(false)}
                  >
                    <Code className="w-4 h-4 mr-2" />
                    Code
                  </Button>
                  <Button
                    variant={previewMode ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode(true)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                </div>
              </div>
              
              {previewMode ? (
                <div className="border rounded-md overflow-hidden">
                  <iframe
                    srcDoc={getPreviewContent()}
                    className="w-full h-80 bg-white"
                    title="Template Preview"
                  />
                </div>
              ) : (
                <textarea
                  value={formData.htmlContent}
                  onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                  className="w-full h-80 p-4 font-mono text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  spellCheck={false}
                />
              )}

              <div className="space-y-2">
                <Label htmlFor="textContent">Plain Text Version (optional)</Label>
                <textarea
                  id="textContent"
                  value={formData.textContent}
                  onChange={(e) => setFormData({ ...formData, textContent: e.target.value })}
                  className="w-full h-24 p-3 text-sm border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Plain text version for email clients that don't support HTML..."
                />
              </div>
            </TabsContent>

            <TabsContent value="variables" className="space-y-4 py-4">
              <div className="flex items-center justify-between">
                <Label>Template Variables</Label>
                <Button variant="outline" size="sm" onClick={addVariable}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Variable
                </Button>
              </div>

              <div className="space-y-3">
                {formData.variables.map((variable, index) => (
                  <Card key={index} className="border">
                    <CardContent className="p-4">
                      <div className="grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-4">
                          <Input
                            placeholder="Variable name"
                            value={variable.name}
                            onChange={(e) => updateVariable(index, { name: e.target.value })}
                          />
                        </div>
                        <div className="col-span-3">
                          <Select
                            value={variable.type}
                            onValueChange={(v) => updateVariable(index, { type: v as any })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="string">String</SelectItem>
                              <SelectItem value="number">Number</SelectItem>
                              <SelectItem value="date">Date</SelectItem>
                              <SelectItem value="boolean">Boolean</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-3 flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={variable.required}
                            onChange={(e) => updateVariable(index, { required: e.target.checked })}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm">Required</span>
                        </div>
                        <div className="col-span-2 flex justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeVariable(index)}
                            disabled={formData.variables.length === 1}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Use as: {'{{'}{variable.name}{'}}'}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm font-medium mb-2">Available Variables:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.variables.filter(v => v.name).map((v) => (
                    <Badge key={v.name} variant="secondary" className="cursor-pointer">
                      {'{{'}{v.name}{'}}'}
                    </Badge>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsCreateDialogOpen(false);
              setEditingTemplate(null);
              resetForm();
            }}>
              Cancel
            </Button>
            {editingTemplate ? (
              <Button 
                onClick={handleUpdateTemplate}
                className="bg-[#062A78] hover:bg-[#062A78]/90"
                disabled={!formData.name}
              >
                Save Changes
              </Button>
            ) : (
              <Button 
                onClick={handleCreateTemplate}
                className="bg-[#062A78] hover:bg-[#062A78]/90"
                disabled={!formData.name}
              >
                Create Template
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
