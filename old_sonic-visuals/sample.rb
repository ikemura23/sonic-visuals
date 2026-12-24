# Sonic Piに貼り付けて実行
osc_send "localhost", 41234, "/scene", "sea" # wave / sea / river
use_bpm 100

live_loop :kick do
  sample :bd_haus, amp: 2
  sleep 1
end

live_loop :hat do
  sync :kick
  sleep 0.5
  sample :drum_cymbal_closed, amp: 0.6
end

live_loop :melody do
  use_synth :pluck
  play scale(:e3, :minor_pentatonic, num_octaves: 2).choose, release: 1.5
  sleep [0.5, 0.5, 1].choose
end
