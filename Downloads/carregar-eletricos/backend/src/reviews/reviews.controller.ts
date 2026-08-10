import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from "@nestjs/common";
import { Request as ExpressRequest } from "express";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { QueryReviewDto } from "./dto/query-review.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("api/v1/stations/:stationId/reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findAll(
    @Param("stationId", ParseUUIDPipe) stationId: string,
    @Query() query: QueryReviewDto,
  ) {
    return this.reviewsService.findAllByStation(stationId, query);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param("stationId", ParseUUIDPipe) stationId: string,
    @Body() dto: CreateReviewDto,
    @Request() req: ExpressRequest & { user: { id: string } },
  ) {
    return this.reviewsService.create(stationId, req.user.id, dto);
  }
}
