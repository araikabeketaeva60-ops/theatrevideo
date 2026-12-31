import { me } from "@/lib/auth"; import { api } from "@/lib/http";
export const dynamic = "force-dynamic";
export const GET = api(async () => me());
