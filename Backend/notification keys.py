from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import serialization
import base64

# Generate private EC key (P-256 curve)
private_key = ec.generate_private_key(ec.SECP256R1())

# Extract private key bytes
private_value = private_key.private_numbers().private_value
private_bytes = private_value.to_bytes(32, byteorder='big')
private_key_b64 = base64.urlsafe_b64encode(private_bytes).decode('utf-8')

# Extract public key (uncompressed: 04 || X || Y)
public_numbers = private_key.public_key().public_numbers()
x = public_numbers.x.to_bytes(32, byteorder='big')
y = public_numbers.y.to_bytes(32, byteorder='big')
public_bytes = b'\x04' + x + y
public_key_b64 = base64.urlsafe_b64encode(public_bytes).decode('utf-8')

print("✅ Public Key (use in React):")
print(public_key_b64)
print("\n✅ Private Key (use in FastAPI):")
print(private_key_b64)
