'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { api } from '@/lib/api';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import { cn, formatDate } from '@/lib/utils';
import { Download, FileText, Printer, ChevronLeft, Calendar, User, ShieldCheck, RefreshCw, Check, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface FRDDocument {
  id: number;
  version: string;
  status: string;
  createdAt: string;
  content: {
    sections?: Section[];
    modules?: Module[];
    requirements?: Requirement[];
    user_flows?: UserFlow[];
  };
}

interface Section {
  title: string;
  content: string;
}

interface Module {
  id: number;
  name: string;
  description: string;
  priority: string;
  sub_modules?: SubModule[];
}

interface SubModule {
  id: number;
  name: string;
  description: string;
}

interface Requirement {
  id: number;
  module_id: number;
  code: string;
  title: string;
  description: string;
  priority: string;
  type: string;
}

interface UserFlow {
  id: number;
  module_id: number;
  title: string;
  steps: string;
}

export default function FRDViewPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [frd, setFrd] = useState<FRDDocument | null>(null);
  const [projectName, setProjectName] = useState('');
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState(false);
  const [regeneratingSectionIndex, setRegeneratingSectionIndex] = useState<number | null>(null);
  const [newSectionContent, setNewSectionContent] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      loadFRD();
    }
  }, [projectId]);

  const loadFRD = async () => {
    try {
      const [frdRes, projectRes] = await Promise.all([
        api.get(`/frd/${projectId}`),
        api.get(`/projects/${projectId}`)
      ]);
      setFrd(frdRes.data?.data || frdRes.data);
      const projectData = projectRes.data?.data || projectRes.data;
      setProjectName(projectData?.title || 'Unknown Project');
    } catch (error: any) {
      console.error('Failed to load FRD:', error);
      if (error.message?.includes('Network') || error.code === 'ERR_NETWORK' || !error.response) {
        setNetworkError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateSection = async (sectionIndex: number) => {
    setRegeneratingSectionIndex(sectionIndex);
    setNewSectionContent(null);
    try {
      const res = await api.post(`/frd/section/generate/${projectId}`, { sectionIndex });
      if (res.data?.success) {
        setNewSectionContent(res.data.data.newContent);
      }
    } catch (error) {
      console.error('Failed to regenerate section', error);
      setRegeneratingSectionIndex(null);
    }
  };

  const handleAcceptSection = async (sectionIndex: number) => {
    if (!newSectionContent) return;
    try {
      const res = await api.post(`/frd/section/accept/${projectId}`, { sectionIndex, newContent: newSectionContent });
      if (res.data?.success) {
        setFrd((prev) => prev ? { ...prev, content: res.data.data.content, version: res.data.data.version } : prev);
        setRegeneratingSectionIndex(null);
        setNewSectionContent(null);
      }
    } catch (error) {
      console.error('Failed to accept section', error);
    }
  };

  const handleRejectSection = () => {
    setRegeneratingSectionIndex(null);
    setNewSectionContent(null);
  };

  const exportToPDF = () => {
    window.print();
  };

  const exportToMarkdown = () => {
    if (!frd) return;
    
    let markdown = `# Functional Requirements Document\n\n`;
    markdown += `**Project:** ${projectName}\n`;
    markdown += `**Version:** ${frd.version}\n`;
    markdown += `**Date:** ${formatDate(frd.createdAt || (frd as any).created_at)}\n\n`;
    
    markdown += `---\n\n`;
    
    if (frd.content.sections) {
      frd.content.sections.forEach(section => {
        markdown += `## ${section.title}\n\n${section.content}\n\n`;
      });
    }
    
    if (frd.content.modules) {
      markdown += `## Modules\n\n`;
      frd.content.modules.forEach(mod => {
        markdown += `### ${mod.name}\n\n${mod.description}\n\n`;
        if (mod.sub_modules?.length) {
          mod.sub_modules.forEach(sub => {
            markdown += `- **${sub.name}**: ${sub.description}\n`;
          });
          markdown += `\n`;
        }
      });
    }
    
    if (frd.content.requirements) {
      markdown += `## Functional Requirements\n\n`;
      frd.content.requirements.forEach(req => {
        markdown += `### ${req.code}: ${req.title}\n\n`;
        markdown += `**Priority:** ${req.priority} | **Type:** ${req.type}\n\n`;
        markdown += `${req.description}\n\n`;
      });
    }
    
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FRD-${projectName.replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-on-surface">
         <div className="animate-pulse flex flex-col items-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full mb-4"></div>
            <div className="h-4 w-32 bg-surface-container rounded"></div>
         </div>
      </div>
    );
  }

  if (networkError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[2rem] p-8 text-center">
          <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-3xl">wifi_off</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Server Not Running</h2>
          <p className="text-on-surface-variant mb-8">The backend server is not running. Please start the server to continue.</p>
          <Button onClick={() => router.push('/')} className="w-full bg-primary text-white rounded-xl h-12">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  if (!frd) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[2rem] p-8 text-center">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-3xl">description</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">No FRD Generated Yet</h2>
          <p className="text-on-surface-variant mb-8">The Functional Requirements Document hasn't been generated yet. Complete the questionnaire and generate your FRD.</p>
          <Button onClick={() => router.push(`/projects/${projectId}`)} className="w-full bg-primary text-white rounded-xl h-12">
            Back to Project
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="min-h-screen flex flex-col bg-background">
        {/* Header - Hidden on Print */}
        <header className="h-20 flex items-center justify-between px-8 sm:px-12 glass-header sticky top-0 z-50 print:hidden">
           <button 
            onClick={() => router.push(`/projects/${projectId}`)}
            className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors font-bold text-sm"
           >
             <ChevronLeft className="w-5 h-5" />
             Back to Project
           </button>
           <div className="flex items-center gap-4">
             <Button 
              variant="outline" 
              onClick={exportToMarkdown}
              className="h-10 px-6 rounded-lg font-bold border-surface-container hover:bg-surface-container-low flex gap-2"
             >
               <FileText className="w-4 h-4" />
               Export Markdown
             </Button>
             <Button 
              onClick={exportToPDF}
              className="h-10 px-6 bg-primary text-white rounded-lg font-bold shadow-lg shadow-primary hover:scale-105 active:scale-95 transition-all flex gap-2"
             >
               <Printer className="w-4 h-4" />
               Print / PDF
             </Button>
           </div>
        </header>

        {/* Document Container */}
        <div className="flex-1 py-16 sm:py-24 px-8 sm:px-16 lg:px-32 max-w-6xl mx-auto w-full animate-fade-in print:p-0 print:max-w-none">
           {/* Document Metadata Area */}
           <div className="mb-20 space-y-8">
              <div className="flex items-center gap-4 text-primary font-bold tracking-[0.2em] uppercase text-[10px] print:text-xs">
                <span>Technical Architecture</span>
                <span className="w-1 h-1 bg-primary/30 rounded-full"></span>
                <span>v.{frd.version}</span>
              </div>
              
              <h1 className="text-6xl sm:text-7xl font-black tracking-tighter text-on-background leading-none">
                Functional <br/> Requirements <br/> Document
              </h1>
              
              <div className="flex flex-wrap gap-12 pt-8 border-t border-surface-container">
                 <div className="space-y-1">
                   <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                     <User className="w-3 h-3" /> Project
                   </p>
                   <p className="text-xl font-bold text-on-background">{projectName}</p>
                 </div>
                 <div className="space-y-1">
                   <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                     <Calendar className="w-3 h-3" /> Date
                   </p>
                   <p className="text-xl font-bold text-on-background">{formatDate(frd.createdAt || (frd as any).created_at)}</p>
                 </div>
                 <div className="space-y-1">
                   <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
                     <ShieldCheck className="w-3 h-3" /> Status
                   </p>
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="text-xl font-bold text-on-background uppercase">{frd.status}</p>
                   </div>
                 </div>
              </div>
           </div>

           {/* Content Sections */}
           <div className="space-y-24">
              {frd.content.sections?.map((section: any, idx: number) => (
                <section key={idx} className="space-y-8 animate-slide-up relative group" style={{ animationDelay: `${idx * 100}ms` }}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-black tracking-tight flex items-center gap-6">
                      <span className="text-primary font-black opacity-20 text-xl">0{idx + 1}</span>
                      {section.title}
                    </h2>
                    {regeneratingSectionIndex !== idx && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRegenerateSection(idx)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 print:hidden text-primary border-primary/20 hover:bg-primary/5"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Regenerate
                      </Button>
                    )}
                  </div>

                  {regeneratingSectionIndex === idx ? (
                    <div className="mt-4 p-6 border-2 border-primary/20 rounded-2xl bg-surface-container-lowest shadow-inner">
                      {newSectionContent ? (
                        <div className="space-y-6">
                          <div className="flex justify-between items-center border-b border-surface-container pb-4 mb-4">
                            <h3 className="font-bold text-lg text-primary flex items-center gap-2">
                              <RefreshCw className="w-5 h-5" /> Comparison View
                            </h3>
                            <div className="flex gap-2">
                              <Button variant="outline" onClick={handleRejectSection} className="text-red-500 border-red-200 hover:bg-red-50">
                                <X className="w-4 h-4 mr-2" /> Reject
                              </Button>
                              <Button onClick={() => handleAcceptSection(idx)} className="bg-green-500 hover:bg-green-600 text-white">
                                <Check className="w-4 h-4 mr-2" /> Accept
                              </Button>
                            </div>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-8">
                            <div>
                              <div className="inline-block px-3 py-1 bg-surface-container rounded-full text-xs font-bold text-on-surface-variant mb-4 uppercase tracking-wider">Current Content</div>
                              <div className="text-sm text-on-surface-variant leading-relaxed opacity-70">
                                <ReactMarkdown 
                                  remarkPlugins={[remarkGfm]}
                                  components={{
                                    table: ({node, ...props}) => <div className="overflow-x-auto my-4"><table className="w-full border-collapse" {...props} /></div>,
                                    th: ({node, ...props}) => <th className="border border-outline-variant bg-surface-container-low p-2 text-left font-bold text-xs" {...props} />,
                                    td: ({node, ...props}) => <td className="border border-outline-variant p-2 text-xs" {...props} />,
                                    p: ({node, ...props}) => <p className="mb-2 whitespace-pre-wrap" {...props} />,
                                    ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-2 space-y-1" {...props} />,
                                    ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-2 space-y-1" {...props} />,
                                  }}
                                >
                                  {section.content}
                                </ReactMarkdown>
                              </div>
                            </div>
                            <div>
                              <div className="inline-block px-3 py-1 bg-primary/10 rounded-full text-xs font-bold text-primary mb-4 uppercase tracking-wider">New Content</div>
                              <div className="text-sm text-on-surface leading-relaxed">
                                <ReactMarkdown 
                                  remarkPlugins={[remarkGfm]}
                                  components={{
                                    table: ({node, ...props}) => <div className="overflow-x-auto my-4"><table className="w-full border-collapse" {...props} /></div>,
                                    th: ({node, ...props}) => <th className="border border-outline-variant bg-surface-container-low p-2 text-left font-bold text-xs" {...props} />,
                                    td: ({node, ...props}) => <td className="border border-outline-variant p-2 text-xs" {...props} />,
                                    p: ({node, ...props}) => <p className="mb-2 whitespace-pre-wrap" {...props} />,
                                    ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-2 space-y-1" {...props} />,
                                    ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-2 space-y-1" {...props} />,
                                  }}
                                >
                                  {newSectionContent}
                                </ReactMarkdown>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-on-surface-variant">
                          <RefreshCw className="w-8 h-8 animate-spin text-primary mb-4" />
                          <p className="font-bold">Regenerating {section.title}...</p>
                          <p className="text-sm mt-2 opacity-70">Using AI to analyze project context and improve content</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-lg text-on-surface-variant leading-relaxed max-w-4xl">
                       <ReactMarkdown 
                         remarkPlugins={[remarkGfm]}
                         components={{
                           table: ({node, ...props}) => <div className="overflow-x-auto my-6"><table className="w-full border-collapse" {...props} /></div>,
                           th: ({node, ...props}) => <th className="border border-outline-variant bg-surface-container-low p-4 text-left font-bold text-sm tracking-wide text-on-surface" {...props} />,
                           td: ({node, ...props}) => <td className="border border-outline-variant p-4 text-sm align-top" {...props} />,
                           h1: ({node, ...props}) => <h1 className="text-3xl font-bold mt-8 mb-4 text-on-background" {...props} />,
                           h2: ({node, ...props}) => <h2 className="text-2xl font-bold mt-8 mb-4 text-on-background" {...props} />,
                           h3: ({node, ...props}) => <h3 className="text-xl font-bold mt-6 mb-3 text-on-background" {...props} />,
                           h4: ({node, ...props}) => <h4 className="text-lg font-bold mt-4 mb-2 text-on-background" {...props} />,
                           p: ({node, ...props}) => <p className="mb-4 whitespace-pre-wrap" {...props} />,
                           ul: ({node, ...props}) => <ul className="list-disc pl-8 mb-4 space-y-1" {...props} />,
                           ol: ({node, ...props}) => <ol className="list-decimal pl-8 mb-4 space-y-1" {...props} />,
                           strong: ({node, ...props}) => <strong className="font-bold text-on-background" {...props} />,
                           blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-primary/50 pl-4 italic text-on-surface-variant my-4" {...props} />,
                         }}
                       >
                         {section.content}
                       </ReactMarkdown>
                    </div>
                  )}
                </section>
              ))}

              {frd.content.modules && frd.content.modules.length > 0 && (
                <section className="space-y-12">
                   <h2 className="text-3xl font-black tracking-tight flex items-center gap-6">
                    <span className="text-primary font-black opacity-20 text-xl">0{frd.content.sections?.length ? frd.content.sections.length + 1 : 1}</span>
                    System Modules
                  </h2>
                  <div className="grid grid-cols-1 gap-6">
                    {frd.content.modules.map((mod, mIdx) => (
                       <div key={mIdx} className="bg-surface-container-lowest border border-outline-variant rounded-3xl p-10 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 group overflow-hidden relative">
                          <div className="absolute top-0 right-0 p-8 text-8xl font-black opacity-5 text-primary group-hover:scale-110 group-hover:-translate-y-4 group-hover:opacity-10 transition-all duration-500">
                             0{mIdx + 1}
                          </div>
                          <div className="relative z-10">
                            <h3 className="text-3xl font-black mb-4 drop-shadow-sm">{mod.name}</h3>
                            <p className="text-on-surface-variant text-base leading-relaxed mb-10 max-w-2xl">{mod.description}</p>
                            
                            {mod.sub_modules && mod.sub_modules.length > 0 && (
                              <div className="pt-6 border-t border-surface-container/50">
                                <p className="text-[10px] font-black tracking-widest uppercase text-primary mb-4">Functional Capabilities</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  {mod.sub_modules.map((sub, sIdx) => (
                                    <div key={sIdx} className="flex gap-3 items-start">
                                       <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary/40"></div>
                                       <div>
                                          <p className="font-bold text-sm text-on-background">{sub.name}</p>
                                          <p className="text-xs text-on-surface-variant">{sub.description}</p>
                                       </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                       </div>
                    ))}
                  </div>
                </section>
              )}

              {frd.content.requirements && frd.content.requirements.length > 0 && (
                <section className="space-y-12">
                   <h2 className="text-3xl font-black tracking-tight flex items-center gap-6">
                    <span className="text-primary font-black opacity-20 text-xl">
                      {frd.content.sections?.length ? frd.content.sections.length + 2 : (frd.content.modules ? 2 : 1)}
                    </span>
                    Functional Requirements
                  </h2>
                  <div className="border border-outline-variant rounded-3xl overflow-hidden bg-surface-container-lowest shadow-xl shadow-primary/5">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-surface-container-low/50 text-left border-b border-outline-variant">
                          <th className="w-[1%] whitespace-nowrap pl-8 pr-4 py-8 text-[11px] font-black uppercase tracking-[0.2em] text-on-surface-variant/70">Code</th>
                          <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-on-surface-variant/70">Requirement</th>
                          <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-on-surface-variant/70">Priority</th>
                          <th className="p-8 text-[11px] font-black uppercase tracking-[0.2em] text-on-surface-variant/70">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {frd.content.requirements.map((req, rIdx) => (
                          <tr key={rIdx} className="border-b border-outline-variant hover:bg-primary/5 transition-all duration-300 group last:border-b-0">
                            <td className="w-[1%] whitespace-nowrap pl-8 pr-4 py-8 font-mono text-sm text-on-background font-black">{req.code.replace('FR-', '')}</td>
                            <td className="p-6">
                               <p className="font-bold text-on-background mb-1">{req.title}</p>
                               <div className="text-sm text-on-surface-variant leading-relaxed max-w-4xl">
                                 <ReactMarkdown
                                   remarkPlugins={[remarkGfm]}
                                   components={{
                                     p: ({node, ...props}) => <p className="mb-2 last:mb-0 whitespace-pre-wrap" {...props} />,
                                     ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                                     strong: ({node, ...props}) => <strong className="font-bold text-on-background" {...props} />,
                                   }}
                                 >
                                   {req.description
                                     .replace(/\*\*Answer:\*\*/g, '\n\n**Answer:**\n\n')
                                     .replace(/\*\*Extra:\*\*/g, '\n\n**Extra:**\n\n')}
                                 </ReactMarkdown>
                               </div>
                            </td>
                            <td className="p-6">
                               <span className={cn(
                                 "px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap inline-block",
                                 req.priority === 'High' ? "bg-red-50 text-red-600" :
                                 req.priority === 'Medium' ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
                               )}>
                                 {req.priority}
                               </span>
                            </td>
                            <td className="p-6 text-xs font-bold text-on-surface-variant">{req.type}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
           </div>

           <div className="mt-40 pt-16 border-t border-surface-container flex flex-col items-center gap-6 print:hidden">
              <p className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-[0.4em]">Engineered with Speco Intelligence</p>
              <div className="flex gap-4">
                 <button 
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="w-12 h-12 rounded-full border border-surface-container flex items-center justify-center text-on-surface-variant hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm"
                 >
                   <span className="material-symbols-outlined">arrow_upward</span>
                 </button>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
