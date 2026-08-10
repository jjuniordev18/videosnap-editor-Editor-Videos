import { Module } from "@nestjs/common";
import { StationsService } from "./stations.service";
import { StationsController } from "./stations.controller";
import { ReviewsModule } from "../reviews/reviews.module";

@Module({
  imports: [ReviewsModule],
  controllers: [StationsController],
  providers: [StationsService],
  exports: [StationsService],
})
export class StationsModule {}
