
import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env';
import { HikeStatisticsDto } from '../types/dtos';

export class AIService {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: env.ANTHROPIC_API_KEY,
    });
  }

  async computeHikeStatistics(
    project: string,
    team: string,
    hikeValues: number[]
  ): Promise<HikeStatisticsDto> {
    const prompt = this.buildPrompt(project, team, hikeValues);

    const message = await this.client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return this.parseStatistics(responseText);
  }

  private buildPrompt(project: string, team: string, hikeValues: number[]): string {
    return `You are a statistical calculation assistant. Given the following employee hike percentages for ${project} - ${team}, calculate these four statistics:

1. Highest hike percentage
2. Lowest hike percentage  
3. Average hike percentage (mean)
4. Total money spent on hikes (sum of all percentages)

Employee hike percentages:
${hikeValues.map((val, idx) => `Employee ${idx + 1}: ${val}%`).join('\n')}

Return ONLY a valid JSON object with this exact structure (no markdown, no explanations):
{
  "highest_hike": <number>,
  "lowest_hike": <number>,
  "hike_average": <number>,
  "total_spend": <number>
}`;
  }

  private parseStatistics(responseText: string): HikeStatisticsDto {
    let jsonText = responseText.trim();
    
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```\s*/g, '').replace(/```\s*$/g, '');
    }

    try {
      const parsed = JSON.parse(jsonText);
      
      return {
        highest_hike: Number(parsed.highest_hike),
        lowest_hike: Number(parsed.lowest_hike),
        hike_average: Number(parsed.hike_average),
        total_spend: Number(parsed.total_spend),
      };
    } catch (error) {
      throw new Error(`Failed to parse AI response: ${responseText}`);
    }
  }
}
