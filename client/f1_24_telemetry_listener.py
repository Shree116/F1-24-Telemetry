import socket
import struct

UDP_IP = "0.0.0.0"
UDP_PORT = 20777

# F1 24 header (same layout as F1 23 per Codemasters docs)
# < = little endian
# H   uint16  packetFormat
# B   uint8   gameMajorVersion
# B   uint8   gameMinorVersion
# B   uint8   packetVersion
# B   uint8   packetId
# Q   uint64  sessionUID
# f   float   sessionTime
# I   uint32  frameIdentifier
# B   uint8   overallFrameIdentifier
# B   uint8   playerCarIndex
# B   uint8   secondaryPlayerCarIndex
HEADER_FORMAT = "<HBBBBQfIBB"
HEADER_SIZE = struct.calcsize(HEADER_FORMAT)

# Packet IDs from F1 23/24 spec (for reference)
PACKET_TYPES = {
    0: "Motion",
    1: "Session",
    2: "Lap Data",
    3: "Event",
    4: "Participants",
    5: "Car Setups",
    6: "Car Telemetry",
    7: "Car Status",
    8: "Final Classification",
    9: "Lobby Info",
    10: "Car Damage",
    11: "Session History",
    12: "Tyre Sets",
    13: "Motion Ex",
}

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind((UDP_IP, UDP_PORT))

print(f"Listening for F1 24 UDP telemetry on {UDP_IP}:{UDP_PORT}...")

while True:
    data, addr = sock.recvfrom(4096)
    print("\n=== Packet ===")
    print(f"From: {addr}, bytes: {len(data)}")

    if len(data) < HEADER_SIZE:
        print(f"Packet too short for header (len={len(data)}, expected>={HEADER_SIZE})")
        continue

    header = struct.unpack_from(HEADER_FORMAT, data, 0)

    (
        packet_format,
        game_major,
        game_minor,
        packet_version,
        packet_id,
        session_uid,
        session_time,
        frame_identifier,
        overall_frame_identifier,
        player_car_index,
        secondary_player_car_index,
    ) = header

    packet_type = PACKET_TYPES.get(packet_id, "Unknown")

    print(f"packetFormat:              {packet_format}")
    print(f"gameVersion:               {game_major}.{game_minor}")
    print(f"packetVersion:             {packet_version}")
    print(f"packetId:                  {packet_id} ({packet_type})")
    print(f"sessionUID:                {session_uid}")
    print(f"sessionTime:               {session_time:.3f}")
    print(f"frameIdentifier:           {frame_identifier}")
    print(f"overallFrameIdentifier:    {overall_frame_identifier}")
    print(f"playerCarIndex:            {player_car_index}")
    print(f"secondaryPlayerCarIndex:   {secondary_player_car_index}")

    # Example: if you want to only show Car Telemetry packets (id=6), skip others
    # if packet_id != 6:
    #     continue

    # TODO: add per-packet-type parsing here based on F1 24 UDP spec
