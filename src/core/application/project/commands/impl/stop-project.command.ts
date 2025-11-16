import { BaseCommand } from '@Application/common/base.command';
import { ProjectId } from '@Application/common/dtos/project-id.dto';
import { StopProjectDto } from '@Application/project/dtos/inputs/stop-project.dto';

type StopProjectCommandParameter = ProjectId & StopProjectDto;

export class StopProjectCommand extends BaseCommand {
  constructor(
    readonly stopProjectCommandParameter: StopProjectCommandParameter,
  ) {
    super();
  }
}
