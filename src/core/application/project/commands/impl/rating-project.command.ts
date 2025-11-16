import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { RatingProjectDto } from '@Application/project/dtos/inputs/rating-project.dto';

type RatingProjectCommandParameter = ProjectId &
  RatingProjectDto & { isComplete: boolean };

export class RatingProjectCommand extends BaseCommand {
  constructor(
    readonly ratingProjectCommandParameter: RatingProjectCommandParameter,
  ) {
    super();
  }
}
