import { useState, useRef, useEffect } from 'react';
import { Order, ChecklistItem, Photo } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Camera, FileText, CheckCircle, Upload, PenTool, Download } from 'lucide-react';
import { format } from 'date-fns';
import SignatureCanvas from 'signature_pad';
import jsPDF from 'jspdf';
import { toast } from 'sonner';

interface TechnicianWorkflowProps {
  order: Order;
  onUpdateChecklist: (orderId: string, checklist: ChecklistItem[]) => void;
  onAddPhoto: (orderId: string, photo: Photo) => void;
  onCompleteOrder: (orderId: string, signature: string, signedBy: string) => void;
}

export function TechnicianWorkflow({
  order,
  onUpdateChecklist,
  onAddPhoto,
  onCompleteOrder,
}: TechnicianWorkflowProps) {
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [taskNotes, setTaskNotes] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [signaturePad, setSignaturePad] = useState<SignatureCanvas | null>(null);
  const [clientName, setClientName] = useState(order.client.contactPerson);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (canvasRef.current && !signaturePad) {
      const pad = new SignatureCanvas(canvasRef.current, {
        backgroundColor: 'rgb(255, 255, 255)',
        penColor: 'rgb(0, 0, 0)',
      });
      setSignaturePad(pad);
    }
  }, [signaturePad]);

  const completedTasks = order.checklist.filter((item) => item.completed).length;
  const progressPercentage = (completedTasks / order.checklist.length) * 100;

  const handleToggleTask = (taskId: string, completed: boolean) => {
    const updatedChecklist = order.checklist.map((item) =>
      item.id === taskId
        ? { ...item, completed, timestamp: completed ? new Date().toISOString() : undefined }
        : item
    );
    onUpdateChecklist(order.id, updatedChecklist);
    toast.success(completed ? 'Task completed' : 'Task marked incomplete');
  };

  const handleAddTaskNotes = (taskId: string) => {
    const updatedChecklist = order.checklist.map((item) =>
      item.id === taskId ? { ...item, notes: taskNotes } : item
    );
    onUpdateChecklist(order.id, updatedChecklist);
    setTaskNotes('');
    setSelectedTask(null);
    toast.success('Notes added to task');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newPhoto: Photo = {
          id: 'ph-' + Date.now(),
          url: reader.result as string,
          caption: photoCaption || 'Installation photo',
          timestamp: new Date().toISOString(),
        };
        onAddPhoto(order.id, newPhoto);
        setPhotoCaption('');
        toast.success('Photo uploaded successfully');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearSignature = () => {
    signaturePad?.clear();
  };

  const handleCompleteInstallation = () => {
    if (!signaturePad || signaturePad.isEmpty()) {
      toast.error('Please provide client signature');
      return;
    }

    if (completedTasks < order.checklist.length) {
      toast.error('Please complete all checklist items before finishing');
      return;
    }

    const signatureData = signaturePad.toDataURL();
    onCompleteOrder(order.id, signatureData, clientName);
    toast.success('Installation completed successfully!');
  };

  const generatePDFReport = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Installation Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Order Number: ${order.orderNumber}`, 20, 35);
    doc.text(`Client: ${order.client.name}`, 20, 45);
    doc.text(`Location: ${order.siteAddress}`, 20, 55);
    doc.text(`Technician: ${order.technician?.name || 'N/A'}`, 20, 65);
    doc.text(`Date: ${format(new Date(), 'PPP')}`, 20, 75);
    
    // Checklist
    doc.setFontSize(14);
    doc.text('Installation Checklist', 20, 90);
    doc.setFontSize(10);
    
    let yPos = 100;
    order.checklist.forEach((item, index) => {
      const status = item.completed ? '[✓]' : '[ ]';
      doc.text(`${status} ${item.task}`, 25, yPos);
      if (item.notes) {
        doc.setFontSize(8);
        doc.text(`   Notes: ${item.notes}`, 25, yPos + 5);
        yPos += 5;
        doc.setFontSize(10);
      }
      yPos += 10;
      
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
    });
    
    // Equipment
    yPos += 10;
    doc.setFontSize(14);
    doc.text('Equipment Deployed', 20, yPos);
    doc.setFontSize(10);
    yPos += 10;
    
    order.equipmentRequired.forEach((eq) => {
      doc.text(`• ${eq.name} (SN: ${eq.serialNumber})`, 25, yPos);
      yPos += 7;
    });
    
    // Signature
    if (order.signature) {
      yPos += 15;
      doc.text(`Signed by: ${order.signedBy}`, 20, yPos);
      doc.text(`Date: ${format(new Date(order.completedAt || new Date()), 'PPp')}`, 20, yPos + 7);
    }
    
    doc.save(`${order.orderNumber}_Installation_Report.pdf`);
    toast.success('PDF report generated');
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Installation Workflow</h2>
          <p className="text-muted-foreground">Order: {order.orderNumber}</p>
        </div>
        {order.status === 'completed' && (
          <Button onClick={generatePDFReport}>
            <Download className="mr-2 h-4 w-4" />
            Download Report
          </Button>
        )}
      </div>

      {/* Order Info */}
      <Card>
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium">Client</p>
              <p className="text-sm text-muted-foreground">{order.client.name}</p>
              <p className="text-sm text-muted-foreground">{order.client.contactPerson}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Location</p>
              <p className="text-sm text-muted-foreground">{order.siteAddress}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Priority</p>
              <Badge>{order.priority.toUpperCase()}</Badge>
            </div>
            <div>
              <p className="text-sm font-medium">Status</p>
              <Badge>{order.status.replace('_', ' ').toUpperCase()}</Badge>
            </div>
          </div>
          {order.notes && (
            <div>
              <p className="text-sm font-medium">Special Instructions</p>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Installation Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>
                {completedTasks} of {order.checklist.length} tasks completed
              </span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} />
          </div>
        </CardContent>
      </Card>

      {/* Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Installation Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.checklist.map((item) => (
            <div key={item.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Checkbox
                  id={item.id}
                  checked={item.completed}
                  onCheckedChange={(checked) => handleToggleTask(item.id, checked as boolean)}
                  disabled={order.status === 'completed'}
                />
                <div className="flex-1">
                  <label htmlFor={item.id} className="text-sm font-medium cursor-pointer">
                    {item.task}
                  </label>
                  {item.timestamp && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Completed: {format(new Date(item.timestamp), 'PPp')}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-sm text-muted-foreground mt-2 bg-muted p-2 rounded">
                      {item.notes}
                    </p>
                  )}
                </div>
                {!item.notes && order.status !== 'completed' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedTask(item.id)}
                  >
                    Add Notes
                  </Button>
                )}
              </div>
              {selectedTask === item.id && (
                <div className="space-y-2 pl-7">
                  <Textarea
                    placeholder="Add notes for this task..."
                    value={taskNotes}
                    onChange={(e) => setTaskNotes(e.target.value)}
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleAddTaskNotes(item.id)}>
                      Save Notes
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setSelectedTask(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Photo Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Installation Photos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {order.status !== 'completed' && (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Photo caption (optional)"
                value={photoCaption}
                onChange={(e) => setPhotoCaption(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Photo
              </Button>
            </div>
          )}
          
          {order.photos.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {order.photos.map((photo) => (
                <div key={photo.id} className="space-y-2">
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    className="w-full h-40 object-cover rounded-lg border"
                  />
                  <div>
                    <p className="text-sm font-medium">{photo.caption}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(photo.timestamp), 'PP p')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No photos uploaded yet</p>
          )}
        </CardContent>
      </Card>

      {/* Digital Signature */}
      {order.status !== 'completed' && completedTasks === order.checklist.length && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PenTool className="h-5 w-5" />
              Client Sign-Off
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Client Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Signature</label>
              <div className="border rounded-lg overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={600}
                  height={200}
                  className="touch-none w-full"
                />
              </div>
              <Button variant="outline" size="sm" onClick={handleClearSignature}>
                Clear Signature
              </Button>
            </div>

            <Button onClick={handleCompleteInstallation} className="w-full" size="lg">
              <CheckCircle className="mr-2 h-5 w-5" />
              Complete Installation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Completed Status */}
      {order.status === 'completed' && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium text-green-900">Installation Completed</p>
                <p className="text-sm text-green-700">
                  Signed by {order.signedBy} on {format(new Date(order.completedAt!), 'PPp')}
                </p>
              </div>
            </div>
            {order.signature && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Client Signature:</p>
                <img src={order.signature} alt="Signature" className="border rounded h-24" />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
