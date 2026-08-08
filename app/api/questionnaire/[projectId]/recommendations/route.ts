import { NextResponse } from 'next/server';
import { Project, Question } from '@/lib/db/models';
import { aiService } from '@/lib/ai/ai.service';

export async function POST(req: Request, { params }: { params: { projectId: string } }) {
  try {
    const body = await req.json();
    const { questionId } = body;
    
    if (!questionId) {
      return NextResponse.json({ error: 'questionId is required' }, { status: 400 });
    }

    const project = await (Project as any).findById(params.projectId);
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const question = await (Question as any).findById(questionId);
    if (!question) {
      return NextResponse.json({ error: 'Question not found' }, { status: 404 });
    }

    const recommendations = await aiService.generateExtraRequirementsRecommendations(project as any, (question as any).question);

    return NextResponse.json({ recommendations });
  } catch (error: any) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
