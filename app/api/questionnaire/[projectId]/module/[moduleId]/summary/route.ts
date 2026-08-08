import { NextResponse } from 'next/server';
import { Project, Module, SubModule, Question, Answer } from '@/lib/db/models';
import { aiService } from '@/lib/ai/ai.service';
import { getAuthUser } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: { projectId: string; moduleId: string } }
) {
  try {
    const user = await getAuthUser(request as any);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = (user as any).id;

    const { projectId, moduleId } = params;

    const project = await Project.findOne({
      where: { id: projectId, userId }
    }) as any;

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const module = await Module.findOne({
      where: { id: moduleId, projectId },
      include: [
        { model: SubModule },
        { model: Question, where: { isActive: true }, required: false }
      ]
    }) as any;

    if (!module) {
      return NextResponse.json({ error: 'Module not found' }, { status: 404 });
    }

    const answers = await Answer.findAll({
      where: { projectId }
    }) as any[];

    const answerMap: Record<string, any> = {};
    for (const answer of answers) {
      answerMap[answer.questionId] = {
        selectedOptions: answer.selectedOptions,
        textValue: answer.textValue
      };
    }

    const result = await aiService.generateModuleWorkflowAndSuggestions(project, module, answerMap);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Module summary API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate module summary' },
      { status: 500 }
    );
  }
}
