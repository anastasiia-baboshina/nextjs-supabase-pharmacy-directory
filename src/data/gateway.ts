import "server-only";
import { readPublicSupabaseEnv } from "@/config/env";
import type { PharmacyRepository, PostcodeResolver } from "@/domain/ports";
import { createPostcodesIoResolver } from "@/services/postcodes-io";
import { createPublicClient } from "./clients";
import { createPharmacyRepository } from "./pharmacy-repository";

/**
 * Single data gateway for the website (the composition root).
 * Pages and route handlers get their dependencies here and nowhere else, so swapping the
 * database or faking it in tests touches exactly one file.
 */
let repo: PharmacyRepository | undefined;
let resolver: PostcodeResolver | undefined;

export function getPharmacyRepository(): PharmacyRepository {
  repo ??= createPharmacyRepository(createPublicClient(readPublicSupabaseEnv()));
  return repo;
}

export function getPostcodeResolver(): PostcodeResolver {
  resolver ??= createPostcodesIoResolver();
  return resolver;
}
