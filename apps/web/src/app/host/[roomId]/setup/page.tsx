import { RoomSetupView } from "@/views/host-room/RoomSetupView";

export default async function RoomSetupPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  return <RoomSetupView roomCode={roomId} />;
}
